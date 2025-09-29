import { motion } from 'framer-motion';
import { DollarSign, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useCompanyStore } from '@/store/companyStore';
import { mockPayments } from '@/mocks/payments';
import { mockPayslips } from '@/mocks/payruns';
import { mockEmployees } from '@/mocks/employees';

export default function CashierDashboard() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  
  const companyId = user?.companyId || selectedCompany?.id;
  
  const payments = mockPayments.filter(p => p.companyId === companyId);
  const payslips = mockPayslips.filter(ps => ps.companyId === companyId);
  const employees = mockEmployees.filter(e => e.companyId === companyId);
  
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const completedPayments = payslips.filter(ps => ps.status === 'PAID').length;
  const pendingPayments = payslips.filter(ps => ps.status === 'PENDING' || ps.status === 'APPROVED').length;
  
  const currency = selectedCompany?.currency || 'FCFA';
  
  const formatCurrency = (amount: number) => {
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
      icon: DollarSign,
      color: 'text-success',
    },
    {
      title: 'Paiements Complétés',
      value: completedPayments.toString(),
      change: payslips.length > 0 ? `${Math.round((completedPayments / payslips.length) * 100)}% du total` : '0%',
      icon: CheckCircle,
      color: 'text-primary',
    },
    {
      title: 'En Attente',
      value: pendingPayments.toString(),
      change: 'À traiter',
      icon: Clock,
      color: 'text-warning',
    },
    {
      title: 'Taux de traitement',
      value: payslips.length > 0 ? `${Math.round((completedPayments / payslips.length) * 100)}%` : '0%',
      change: 'Bulletins payés',
      icon: TrendingUp,
      color: 'text-secondary',
    },
  ];

  const pendingPayslips = payslips.filter(
    ps => ps.status === 'APPROVED' || ps.status === 'PENDING'
  );

  const getPaymentMode = (mode: string) => {
    const modes: { [key: string]: string } = {
      CASH: 'Espèces',
      BANK_TRANSFER: 'Virement',
      ORANGE_MONEY: 'Orange Money',
      WAVE: 'Wave',
      OTHER: 'Autre',
    };
    return modes[mode] || mode;
  };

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
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="card-glass">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Button className="btn-primary h-20">
          <DollarSign className="mr-2 h-5 w-5" />
          Nouveau Paiement
        </Button>
        <Button variant="outline" className="h-20">
          <CheckCircle className="mr-2 h-5 w-5" />
          Valider Paiements
        </Button>
      </div>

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
                  <motion.div
                    key={payslip.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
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
                  </motion.div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Payments */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Paiements Récents</CardTitle>
          <CardDescription>
            Historique des derniers paiements effectués
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucun paiement enregistré
              </p>
            ) : (
              payments.slice(0, 5).map((payment, index) => {
                const employee = employees.find(e => e.id === payment.employeeId);
                if (!employee) return null;

                return (
                  <motion.div
                    key={payment.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                        {employee.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{employee.fullName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {getPaymentMode(payment.mode)} • {new Date(payment.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatCurrency(payment.amount)} {currency}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.note}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
