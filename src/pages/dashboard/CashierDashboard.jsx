import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { useAuthStore } from '../../store/authStore';
import { paymentsApi } from '../../api/payments';
import { payslipsApi } from '../../api/payruns';
import { employeesApi } from '../../api/employees';
import { qrAttendanceApi } from '../../api/qrAttendance';

export default function CashierDashboard() {
  const { user, selectedCompany, getEffectiveCompanyId } = useAuthStore();
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [qrExpiresAt, setQrExpiresAt] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const companyId = getEffectiveCompanyId();

  const generateQRCode = async () => {
    setQrLoading(true);
    try {
      const qrData = await qrAttendanceApi.generateQR();
      setQrCode(qrData.qrCode);
      setQrExpiresAt(qrData.expiresAt);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    } finally {
      setQrLoading(false);
    }
  };

  const checkCurrentQR = async () => {
    try {
      const qrData = await qrAttendanceApi.getCurrentQR();
      if (qrData) {
        setQrCode(qrData.qrCode);
        setQrExpiresAt(qrData.expiresAt);
      }
    } catch (error) {
      console.error('Failed to check current QR:', error);
    }
  };

  // Timer for QR code expiration and auto-refresh
  useEffect(() => {
    if (!qrExpiresAt || !autoRefresh) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const expires = new Date(qrExpiresAt).getTime();
      const remaining = Math.max(0, Math.floor((expires - now) / 1000));

      setTimeLeft(remaining);

      // Auto-refresh when 10 seconds left
      if (remaining <= 10 && remaining > 0) {
        generateQRCode();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [qrExpiresAt, autoRefresh]);

  useEffect(() => {
    const fetchData = async () => {
      // Vérification explicite du rôle
      if (user?.role !== 'CASHIER' && user?.role !== 'SUPER_ADMIN') {
        setError('Accès non autorisé - Rôle Caissier requis');
        setLoading(false);
        return;
      }

      if (!companyId) {
        setError('Aucune entreprise sélectionnée');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [paymentsData, payslipsData, employeesData] = await Promise.all([
          paymentsApi.getAll(),
          payslipsApi.getAll(),
          employeesApi.getAll()
        ]);
        setPayments(paymentsData);
        setPayslips(payslipsData);
        setEmployees(employeesData);

        // Check for existing QR code
        await checkCurrentQR();
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [companyId, user]);

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const completedPayments = payslips.filter(ps => ps.status === 'PAID').length;
  const pendingPayments = payslips.filter(ps => ps.status === 'PENDING' || ps.status === 'APPROVED').length;

  const currency = selectedCompany?.currency || 'FCFA';

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      title: 'Paiements ce mois',
      value: `${formatCurrency(totalPaid)} ${currency}`,
      change: `${payments.length} paiements`,
      icon: '💰',
    },
    {
      title: 'Paiements Complétés',
      value: completedPayments.toString(),
      change: payslips.length > 0 ? `${Math.round((completedPayments / payslips.length) * 100)}% du total` : '0%',
      icon: '✅',
    },
    {
      title: 'En Attente',
      value: pendingPayments.toString(),
      change: 'À traiter',
      icon: '⏳',
    },
    {
      title: 'Taux de traitement',
      value: payslips.length > 0 ? `${Math.round((completedPayments / payslips.length) * 100)}%` : '0%',
      change: 'Bulletins payés',
      icon: '📈',
    },
  ];

  const pendingPayslips = payslips.filter(
    ps => ps.status === 'APPROVED' || ps.status === 'PENDING'
  );

  const getPaymentMode = (mode) => {
    const modes = {
      CASH: 'Espèces',
      BANK_TRANSFER: 'Virement',
      ORANGE_MONEY: 'Orange Money',
      WAVE: 'Wave',
      OTHER: 'Autre',
    };
    return modes[mode] || mode;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Caissier</h1>
          <p className="text-muted-foreground">
            {selectedCompany?.name || 'Gestion des paiements et validation'}
          </p>
        </div>
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">Erreur: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Caissier</h1>
        <p className="text-muted-foreground">
          {selectedCompany?.name || 'Gestion des paiements et validation'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={stat.title} className="card-glass">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <span className="text-lg">{stat.icon}</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Button className="btn-primary h-20" onClick={() => navigate('/payments/new')}>
          💰 Nouveau Paiement
        </Button>
        <Button variant="outline" className="h-20">
          ✅ Valider Paiements
        </Button>
      </div>

      {/* QR Code Attendance */}
      <Card className="card-glass border-2 border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <span className="text-2xl">📱</span>
            Pointage QR Code
          </CardTitle>
          <CardDescription>
            Présentez ce code au vigile pour valider votre présence. Le code se renouvelle automatiquement toutes les 5 minutes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-6">
            {qrCode ? (
              <div className="text-center space-y-4">
                {/* QR Code Container */}
                <div className="relative inline-block">
                  <img
                    src={qrCode}
                    alt="QR Code pour pointage"
                    className="mx-auto border-4 border-white rounded-xl shadow-2xl"
                    style={{ maxWidth: '280px', width: '100%' }}
                  />
                  {/* Expiration Timer Overlay */}
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-3 py-1 rounded-full text-xs font-medium">
                    {timeLeft > 0 ? `${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}` : 'Expiré'}
                  </div>
                </div>

                {/* Status and Controls */}
                <div className="space-y-3">
                  <div className="flex items-center justify-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${timeLeft > 60 ? 'bg-green-500' : timeLeft > 10 ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></div>
                    <span className="text-sm font-medium">
                      {timeLeft > 60 ? 'Code actif' : timeLeft > 10 ? 'Expiration proche' : 'Renouvellement imminent'}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={autoRefresh}
                        onChange={(e) => setAutoRefresh(e.target.checked)}
                        className="rounded"
                      />
                      Renouvellement auto
                    </label>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={generateQRCode}
                      disabled={qrLoading}
                      className="flex items-center gap-2"
                    >
                      {qrLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          Génération...
                        </>
                      ) : (
                        <>
                          🔄 Régénérer
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground max-w-md">
                    Montrez ce code au vigile à l'entrée. Le code est unique et sécurisé pour éviter toute fraude.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center mx-auto">
                  <span className="text-3xl">📱</span>
                </div>
                <div>
                  <p className="text-muted-foreground mb-4">Générez votre code QR pour pointer</p>
                  <Button
                    onClick={generateQRCode}
                    disabled={qrLoading}
                    className="btn-primary px-8 py-3 text-lg"
                  >
                    {qrLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Génération en cours...
                      </>
                    ) : (
                      <>
                        📱 Générer mon QR Code
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pending Payments */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Bulletins en Attente de Paiement</CardTitle>
          <CardDescription>
            Bulletins approuvés à payer par ordre de priorité
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingPayslips.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucun paiement en attente
              </p>
            ) : (
              pendingPayslips.map((payslip, index) => {
                const employee = employees.find(e => e.id === payslip.employeeId);
                if (!employee) return null;

                return (
                  <div
                    key={payslip.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                        {employee.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{employee.fullName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {employee.position}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-semibold text-lg">
                        {formatCurrency(payslip.netPay)} {currency}
                      </p>
                      <span className={`rounded-full px-3 py-1 text-xs ${
                        payslip.status === 'APPROVED' ? 'badge-success' : 'badge-warning'
                      }`}>
                        {payslip.status === 'APPROVED' ? 'Approuvé' : 'En attente'}
                      </span>
                      <Button size="sm" className="btn-primary">
                        Payer
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}