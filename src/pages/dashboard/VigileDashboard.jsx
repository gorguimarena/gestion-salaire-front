import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, QrCode, Camera, ScanLine, RefreshCw, Clock, UserCheck, AlertCircle, Calendar, List, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { qrAttendanceApi } from '../../api/qrAttendance';
import { attendanceApi } from '../../api/attendance';
import { useToast } from '../../hooks/use-toast';
import { useAuthStore } from '../../store/authStore';
import { useCompanyStore } from '../../store/companyStore';
import { employeesApi } from '../../api/employees';

export default function VigileDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  const [activeTab, setActiveTab] = useState('qr-scan'); 
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [recentScans, setRecentScans] = useState([]);
  const [scanMode, setScanMode] = useState('manual');
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [markingEmployee, setMarkingEmployee] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const companyId = user?.companyId || selectedCompany?.id;

  const loadAttendances = async () => {
    if (!companyId) return;

    setLoading(true);
    try {
      const response = await attendanceApi.getToday();
      setAttendances(response.data || []);
    } catch (error) {
      console.error('Failed to load attendances:', error);

      // Handle authentication errors specifically
      if (error.response?.status === 401) {
        toast({
          title: "Session expirée",
          description: "Votre session a expiré. Veuillez vous reconnecter.",
          variant: "destructive",
        });
        setTimeout(() => {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }, 2000);
        return;
      }

      toast({
        title: "Erreur",
        description: "Impossible de charger les présences du jour",
        variant: "destructive",
      });
      setAttendances([]);
    } finally {
      setLoading(false);
    }
  };

  const handleValidateQR = async () => {
    if (!qrInput.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir les données QR",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      const result = await qrAttendanceApi.validateQR(qrInput);

      if (result.success) {
        setScanResult(result.data);
        toast({
          title: "Présence validée",
          description: `Présence enregistrée pour ${result.data.employee.fullName}`,
        });
        setQrInput('');
        // Reload attendances after successful scan
        loadAttendances();
      } else {
        toast({
          title: "Erreur de validation",
          description: result.error || "QR code invalide",
          variant: "destructive",
        });
      }
    } catch (error) {
      // Handle authentication errors specifically
      if (error.response?.status === 401) {
        toast({
          title: "Session expirée",
          description: "Votre session a expiré. Veuillez vous reconnecter.",
          variant: "destructive",
        });
        // Logout and redirect after a short delay
        setTimeout(() => {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }, 2000);
        return;
      }

      // For other errors, just show the error message
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.message ||
                          "Erreur lors de la validation";

      toast({
        title: "Erreur de validation",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const searchEmployees = async (term) => {
    if (!term.trim() || !companyId) return;

    try {
      const results = await employeesApi.search(term);
      setSearchResults(results);
    } catch (error) {
      console.error('Failed to search employees:', error);
      setSearchResults([]);
    }
  };

  const markAttendance = async (employeeId) => {
    setMarkingEmployee(employeeId);
    try {
      // Call the manual attendance marking API
      await employeesApi.markAttendance(employeeId);

      toast({
        title: "Présence marquée",
        description: "La présence a été enregistrée manuellement avec succès",
      });

      // Remove from search results or update status
      setSearchResults(prev => prev.filter(emp => emp.id !== employeeId));
      setSearchTerm('');
    } catch (error) {
      // Handle authentication errors specifically
      if (error.response?.status === 401) {
        toast({
          title: "Session expirée",
          description: "Votre session a expiré. Veuillez vous reconnecter.",
          variant: "destructive",
        });
        setTimeout(() => {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }, 2000);
        return;
      }

      toast({
        title: "Erreur",
        description: error.response?.data?.message || error.message || "Impossible de marquer la présence",
        variant: "destructive",
      });
    } finally {
      setMarkingEmployee(null);
    }
  };

  useEffect(() => {
    if (activeTab === 'attendance-view') {
      loadAttendances();
    }
  }, [activeTab, companyId]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchTerm && activeTab === 'manual-marking') {
        searchEmployees(searchTerm);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, activeTab]);

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard Vigile
          </h1>
          <p className="text-muted-foreground">
            Gestion des présences des employés
          </p>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="border-b border-border">
        <nav className="flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('qr-scan')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'qr-scan'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            <ScanLine className="h-5 w-5 inline mr-2" />
            Scanner QR
          </button>
          <button
            onClick={() => setActiveTab('manual-marking')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'manual-marking'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            <Users className="h-5 w-5 inline mr-2" />
            Marquage Manuel
          </button>
          <button
            onClick={() => setActiveTab('attendance-view')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'attendance-view'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
            }`}
          >
            <Eye className="h-5 w-5 inline mr-2" />
            Voir Présences
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'qr-scan' && (
        <Card className="card-glass border-2 border-primary/20">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <ScanLine className="h-6 w-6" />
              Scanner QR Code
            </CardTitle>
            <CardDescription>
              Validez la présence des employés en scannant leur QR code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Mode Selection */}
              <div className="flex justify-center">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setScanMode('camera')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      scanMode === 'camera'
                        ? 'bg-white shadow-sm text-primary'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    📷 Caméra
                  </button>
                  <button
                    onClick={() => setScanMode('manual')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      scanMode === 'manual'
                        ? 'bg-white shadow-sm text-primary'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    ⌨️ Manuel
                  </button>
                </div>
              </div>

              {/* Camera Mode */}
              {scanMode === 'camera' && (
                <div className="space-y-4">
                  <div className="relative">
                    <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center overflow-hidden">
                      <div className="text-center">
                        <Camera className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                        <p className="text-lg font-medium text-gray-600 mb-1">Caméra QR</p>
                        <p className="text-sm text-gray-500">Positionnez le QR code dans le cadre</p>
                        <p className="text-xs text-gray-400 mt-2">Fonctionnalité à venir</p>
                      </div>
                    </div>
                    {/* Scanning Animation */}
                    <div className="absolute inset-0 border-2 border-blue-500 rounded-xl animate-pulse pointer-events-none opacity-20" />
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-blue-500 transform -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <Button variant="outline" disabled className="opacity-50">
                      📷 Ouvrir Caméra (Bientôt disponible)
                    </Button>
                  </div>
                </div>
              )}

              {/* Manual Mode */}
              {scanMode === 'manual' && (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ScanLine className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Saisie Manuelle</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Collez les données du QR code scanné manuellement
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="qr-input" className="text-sm font-medium">
                      Données QR Code
                    </Label>
                    <Input
                      id="qr-input"
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      placeholder="Collez les données du QR code ici..."
                      className="font-mono text-sm min-h-[80px] resize-none"
                      as="textarea"
                    />
                    <p className="text-xs text-muted-foreground">
                      Les données sont automatiquement validées et chiffrées côté serveur
                    </p>
                  </div>

                  <Button
                    onClick={handleValidateQR}
                    disabled={processing || !qrInput.trim()}
                    className="w-full btn-primary"
                    size="lg"
                  >
                    {processing ? (
                      <>
                        <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                        Validation en cours...
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-5 w-5 mr-2" />
                        Valider la Présence
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Scan Result - Show for QR Scan tab */}
      {activeTab === 'qr-scan' && scanResult && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-green-800 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Dernière Présence Validée
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-700 font-semibold">
                    {scanResult.employee?.fullName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-green-800">
                    {scanResult.employee?.fullName}
                  </p>
                  <p className="text-sm text-green-600">
                    {scanResult.employee?.position || 'Employé'}
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-green-200">
                <p className="text-xs text-green-600">
                  Validé le {new Date(scanResult.validatedAt).toLocaleString('fr-FR')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'manual-marking' && (
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Marquage Manuel des Présences
            </CardTitle>
            <CardDescription>
              Recherchez un employé et marquez manuellement sa présence
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Search Input */}
              <div className="space-y-2">
                <Label htmlFor="employee-search" className="text-sm font-medium">
                  Rechercher un employé
                </Label>
                <div className="relative">
                  <Input
                    id="employee-search"
                    type="text"
                    placeholder="Tapez le nom de l'employé..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Tapez au moins 2 caractères pour lancer la recherche
                </p>
              </div>

              {/* Search Results */}
              {searchTerm && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    Résultats de recherche ({searchResults.length})
                  </h4>

                  {searchResults.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Aucun employé trouvé</p>
                      <p className="text-sm">Essayez un autre nom</p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {searchResults.map((employee) => (
                        <div key={employee.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <span className="text-primary font-semibold">
                                {employee.fullName.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold">{employee.fullName}</p>
                              <p className="text-sm text-muted-foreground">
                                {employee.position || 'Employé'} • {employee.contractType || 'N/A'}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => markAttendance(employee.id)}
                            disabled={markingEmployee === employee.id}
                            className="flex items-center gap-2"
                          >
                            {markingEmployee === employee.id ? (
                              <>
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                Marquage...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4" />
                                Marquer Présent
                              </>
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Instructions */}
              {!searchTerm && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Marquage Manuel</h3>
                  <p className="text-muted-foreground mb-4">
                    Utilisez le champ de recherche ci-dessus pour trouver un employé et marquer manuellement sa présence
                  </p>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• Tapez le nom de l'employé</p>
                    <p>• Sélectionnez l'employé dans les résultats</p>
                    <p>• Cliquez sur "Marquer Présent"</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'attendance-view' && (
        <Card className="card-glass">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Consultation des Présences
                </CardTitle>
                <CardDescription>
                  Visualisez les présences enregistrées aujourd'hui
                </CardDescription>
              </div>
              <Button
                onClick={loadAttendances}
                disabled={loading}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                <p className="text-muted-foreground">Chargement des présences...</p>
              </div>
            ) : attendances.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune présence trouvée</h3>
                <p className="text-muted-foreground mb-6">
                  Les présences validées apparaîtront ici
                </p>
                <Button onClick={() => navigate('/attendance')} variant="outline">
                  Voir toutes les présences
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    Présences du {new Date().toLocaleDateString('fr-FR')}
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    {attendances.length} présence{attendances.length !== 1 ? 's' : ''} enregistrée{attendances.length !== 1 ? 's' : ''}
                  </span>
                </div>
                {attendances.map((attendance) => (
                  <div key={attendance.id} className="flex items-center justify-between p-4 border rounded-lg bg-green-50 border-green-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-green-800">
                          {attendance.workSchedule?.employee?.fullName}
                        </p>
                        <p className="text-sm text-green-600">
                          {attendance.workSchedule?.employee?.position || 'Employé'} • {attendance.workSchedule?.employee?.contractType || 'N/A'}
                        </p>
                        <p className="text-xs text-green-500 mt-1">
                          {attendance.workedHours ? `${attendance.workedHours}h travaillées` : 'Heures non spécifiées'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-green-600 font-medium">Présent</span>
                      <p className="text-xs text-green-500 mt-1">
                        {new Date(attendance.date).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}