import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { useAuthStore } from '../../store/authStore';
import { qrAttendanceApi } from '../../api/qrAttendance';
import { Clock, QrCode, RefreshCw, UserCheck } from 'lucide-react';

export default function EmployeeDashboard() {
  const { user } = useAuthStore();

  const [qrCode, setQrCode] = useState(null);
  const [qrExpiresAt, setQrExpiresAt] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);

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
    // Check for existing QR code on component mount
    checkCurrentQR();
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = () => {
    if (timeLeft > 120) return 'text-green-600';
    if (timeLeft > 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusText = () => {
    if (timeLeft > 120) return 'Code actif';
    if (timeLeft > 30) return 'Expiration proche';
    if (timeLeft > 0) return 'Renouvellement imminent';
    return 'Code expiré';
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            👤 Mon Espace Employé
          </h1>
          <p className="text-muted-foreground">
            Bienvenue {user?.fullName} - Gérez votre présence
          </p>
        </div>
      </div>

      {/* Welcome Card */}
      <Card className="card-glass border-l-4 border-l-primary">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <UserCheck className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">Pointage Quotidien</h3>
              <p className="text-sm text-muted-foreground">
                Présentez votre QR code au vigile pour valider votre présence
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* QR Code Section */}
      <Card className="card-glass border-2 border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <QrCode className="h-6 w-6" />
            Code QR de Pointage
          </CardTitle>
          <CardDescription>
            Ce code change automatiquement toutes les 5 minutes pour votre sécurité
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-6">
            {qrCode ? (
              <div className="text-center space-y-4">
                {/* QR Code Container */}
                <div className="relative -top-4 inline-block">
                  <img
                    src={qrCode}
                    alt="QR Code pour pointage"
                    className="mx-auto border-4 border-white rounded-xl shadow-2xl"
                    style={{ maxWidth: '280px', width: '100%' }}
                  />
                  {/* Expiration Timer Overlay */}
                  <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-black/90 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                    <Clock className="h-4 w-4 inline mr-1" />
                    {timeLeft > 0 ? formatTime(timeLeft) : 'EXPIRÉ'}
                  </div>
                </div>

                {/* Status and Controls */}
                <div className="space-y-4 -bottom-4 w-full max-w-md">
                  <div className="text-center">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()} bg-current/10`}>
                      <div className={`w-2 h-2 rounded-full ${timeLeft > 120 ? 'bg-green-500' : timeLeft > 30 ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></div>
                      {getStatusText()}
                    </div>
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
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Génération...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4" />
                          Régénérer
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-semibold text-blue-800 mb-2">📋 Instructions</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Présentez ce QR code au vigile à l'entrée</li>
                      <li>• Le code est unique et sécurisé</li>
                      <li>• Il se renouvelle automatiquement toutes les 5 minutes</li>
                      <li>• Assurez-vous qu'il n'est pas expiré avant de pointer</li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <QrCode className="h-12 w-12 text-blue-600" />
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
                        <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        Génération en cours...
                      </>
                    ) : (
                      <>
                        <QrCode className="w-5 h-5 mr-2" />
                        Générer mon QR Code
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

    
    </div>
  );
}