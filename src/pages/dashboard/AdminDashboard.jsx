import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, CreditCard, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { useAuthStore } from '../../store/authStore';
import { employeesApi } from '../../api/employees';
import { payrunsApi, payslipsApi } from '../../api/payruns';
import { companiesApi } from '../../api/companies';

export default function AdminDashboard() {
  const { user, selectedCompany, getEffectiveCompanyId, setSelectedCompany } = useAuthStore();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [payruns, setPayruns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const companyId = getEffectiveCompanyId();

  useEffect(() => {
    const fetchData = async () => {
      // Vérification explicite du rôle
      if (user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
        setError('Accès non autorisé - Rôle Admin requis');
        setLoading(false);
        return;
      }

      // Pour SUPER_ADMIN, attendre que selectedCompany soit défini
      if (user?.role === 'SUPER_ADMIN' && !selectedCompany) {
        setError('Aucune entreprise sélectionnée');
        setLoading(false);
        return;
      }

      // Pour ADMIN régulier, utiliser companyId du user
      if (user?.role === 'ADMIN' && !companyId) {
        // Si pas de selectedCompany mais user a companyId, auto-sélectionner
        if (user.companyId && !selectedCompany) {
          const fetchCompany = async () => {
            try {
              const company = await companiesApi.getById(user.companyId);
              setSelectedCompany(company);
            } catch (err) {
              setError('Impossible de charger l\'entreprise associée');
            }
          };
          fetchCompany();
          setLoading(false);
          return;
        }
        setError('Aucune entreprise sélectionnée');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const [employeesData, payslipsData, payrunsData] = await Promise.all([
          employeesApi.getAll(),
          payslipsApi.getAll(),
          payrunsApi.getAll()
        ]);
        setEmployees(employeesData);
        setPayslips(payslipsData);
        setPayruns(payrunsData);
      } catch (err) {
        console.error('API Error:', err);
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    // Petite attente pour s'assurer que selectedCompany est bien défini
    const timeoutId = setTimeout(() => {
      fetchData();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [companyId, user, selectedCompany]);

  const activeEmployees = employees.filter(e => e.active);
  const pendingPayslips = payslips.filter(ps => ps.status === 'PENDING' || ps.status === 'DRAFT');

  const totalSalary = payslips
    .filter(ps => ps.status === 'APPROVED' || ps.status === 'PAID')
    .reduce((sum, ps) => sum + ps.netPay, 0);

  const currency = selectedCompany?.currency || 'FCFA';

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const stats = [
    {
      title: 'Employés Actifs',
      value: activeEmployees.length.toString(),
      change: `${employees.length - activeEmployees.length} inactifs`,
      icon: '👥',
    },
    {
      title: 'Masse Salariale',
      value: `${formatCurrency(totalSalary)} ${currency}`,
      change: `${payruns.length} payruns`,
      icon: '💰',
    },
    {
      title: 'Bulletins à valider',
      value: pendingPayslips.length.toString(),
      change: `${payslips.length} total`,
      icon: '📄',
    },
    {
      title: 'Taux de traitement',
      value: payslips.length > 0 ? `${Math.round((payslips.filter(ps => ps.status === 'PAID').length / payslips.length) * 100)}%` : '0%',
      change: 'Bulletins payés',
      icon: '📈',
    },
  ];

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

  if (error && user?.role === 'SUPER_ADMIN' && !selectedCompany) {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
              <p className="text-muted-foreground">
                {selectedCompany?.name || 'Gestion des employés et bulletins de paie'}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">Erreur: {error}</p>
        </div>
      </div>
    );
  }

  // For ADMIN without selected company, show company selection view
  if (user?.role === 'ADMIN' && !selectedCompany) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
          <p className="text-muted-foreground">
            Sélectionnez votre entreprise pour accéder aux fonctionnalités
          </p>
        </div>

        <Card className="card-glass max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Sélection d'entreprise</CardTitle>
            <CardDescription>
              Vous devez sélectionner une entreprise pour continuer
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={async () => {
                if (user.companyId) {
                  try {
                    const company = await companiesApi.getById(user.companyId);
                    setSelectedCompany(company);
                  } catch (err) {
                    console.error('Erreur lors du chargement de l\'entreprise:', err);
                  }
                }
              }}
            >
              Sélectionner mon entreprise
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard Administrateur
          </h1>
          <p className="text-muted-foreground">
            {selectedCompany?.name || 'Gestion des employés et bulletins de paie'}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className="text-lg opacity-80">{stat.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
            </CardContent>
            {/* Subtle gradient accent */}
            <div
              className="absolute top-0 right-0 w-16 h-16 opacity-5 rounded-full -translate-y-8 translate-x-8"
              style={{
                background: selectedCompany
                  ? `linear-gradient(135deg, ${selectedCompany.primaryColor}, ${selectedCompany.secondaryColor})`
                  : 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))'
              }}
            />
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Button
          className="h-20 sm:h-24 flex-col gap-2"
          onClick={() => navigate('/employees/new')}
          style={{
            background: selectedCompany
              ? `linear-gradient(135deg, ${selectedCompany.primaryColor}, ${selectedCompany.secondaryColor})`
              : undefined
          }}
        >
          <UserCheck className="h-5 w-5" />
          <span className="text-sm font-medium">Nouvel Employé</span>
        </Button>

        <Button
          variant="outline"
          className="h-20 sm:h-24 flex-col gap-2 border-2 hover:bg-accent"
          onClick={() => navigate('/payruns/new')}
        >
          <CreditCard className="h-5 w-5" />
          <span className="text-sm font-medium">Créer PayRun</span>
        </Button>

        <Button
          variant="secondary"
          className="h-20 sm:h-24 flex-col gap-2 sm:col-span-2 lg:col-span-1"
        >
          <BarChart3 className="h-5 w-5" />
          <span className="text-sm font-medium">Générer Bulletins</span>
        </Button>
      </div>

      {/* Recent Employees */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Employés récents</CardTitle>
              <CardDescription>
                Liste des derniers employés ajoutés
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/employees')}
            >
              Voir tout
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {employees.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">
                Aucun employé
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Commencez par ajouter votre premier employé
              </p>
              <Button onClick={() => navigate('/employees/new')}>
                Ajouter un employé
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {employees.slice(0, 5).map((employee) => (
                <div
                  key={employee.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-all hover:border-primary/50 hover:shadow-sm"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full text-white font-semibold text-sm shrink-0"
                      style={{
                        background: selectedCompany
                          ? `linear-gradient(135deg, ${selectedCompany.primaryColor}, ${selectedCompany.secondaryColor})`
                          : 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))'
                      }}
                    >
                      {employee.fullName.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate">{employee.fullName}</h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {employee.position || 'Sans poste'} • {employee.contractType}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {formatCurrency(employee.salaryOrRate)}
                      </p>
                      <p className="text-xs text-muted-foreground">{currency}</p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        employee.active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                      }`}
                    >
                      {employee.active ? 'Actif' : 'Inactif'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}