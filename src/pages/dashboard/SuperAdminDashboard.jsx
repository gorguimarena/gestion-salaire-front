import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { companiesApi } from '../../api/companies';
import { useAuthStore } from '../../store/authStore';

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { user, setSelectedCompany } = useAuthStore();
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [payruns, setPayruns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      // Vérification explicite du rôle
      if (user?.role !== 'SUPER_ADMIN') {
        setError('Accès non autorisé - Rôle Super Admin requis');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        // Pour le Super Admin, on ne charge que les entreprises
        // Les employés et payruns sont gérés par entreprise
        const companiesData = await companiesApi.getAll();
        setCompanies(companiesData);
        // Ne pas charger les employés et payruns globaux car ils nécessitent un companyId
        setEmployees([]);
        setPayruns([]);
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleViewCompany = (company) => {
    setSelectedCompany(company);
    navigate('/dashboard/admin');
  };

  const activeCompanies = companies.filter(c => c.active).length;

  const stats = [
    {
      title: 'Entreprises',
      value: companies.length.toString(),
      change: `${activeCompanies} actives`,
      icon: '🏢',
    },
    {
      title: 'Taux d\'activité',
      value: companies.length > 0 ? `${Math.round((activeCompanies / companies.length) * 100)}%` : '0%',
      change: 'Entreprises opérationnelles',
      icon: '📈',
    },
    {
      title: 'Gestion Centralisée',
      value: '✅',
      change: 'Contrôle total du système',
      icon: '⚙️',
    },
    {
      title: 'Sécurité',
      value: '🔒',
      change: 'Authentification sécurisée',
      icon: '🛡️',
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

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Super Admin</h1>
          <p className="text-muted-foreground">
            Vue d'ensemble de toutes les entreprises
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
        <h1 className="text-3xl font-bold">Dashboard Super Admin</h1>
        <p className="text-muted-foreground">
          Vue d'ensemble de toutes les entreprises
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

      {/* Companies List */}
      <Card className="card-glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Entreprises</CardTitle>
              <CardDescription>
                Liste de toutes les entreprises enregistrées
              </CardDescription>
            </div>
            <Button className="btn-primary" onClick={() => navigate('/companies/new')}>
              🏢 Nouvelle Entreprise
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {companies.map((company, index) => (
                <div
                  key={company.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-lg text-white font-bold"
                      style={{
                        background: `linear-gradient(135deg, ${company.primaryColor}, ${company.secondaryColor})`
                      }}
                    >
                      {company.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold">{company.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {company.address} • {company.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs ${company.active ? 'badge-success' : 'badge-warning'}`}>
                      {company.active ? 'Active' : 'Inactive'}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => handleViewCompany(company)}>
                      Détails
                    </Button>
                  </div>
                </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}