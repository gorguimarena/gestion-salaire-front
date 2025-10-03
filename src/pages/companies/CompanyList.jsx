import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { companiesApi } from '../../api/companies';
import { useAuthStore } from '../../store/authStore';

const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:3001';

export default function CompanyList() {
  const { user, setSelectedCompany } = useAuthStore();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCompanies = async () => {
      // Double check: only SUPER_ADMIN can access this
      if (user?.role !== 'SUPER_ADMIN') {
        setError('Accès non autorisé');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await companiesApi.getAll();
        setCompanies(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch companies');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [user]);

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entreprise ?')) {
      try {
        await companiesApi.delete(id);
        setCompanies(companies.filter(c => c.id !== id));
      } catch (err) {
        setError(err.message || 'Failed to delete company');
      }
    }
  };

  const handleViewCompany = async (company) => {
    // Pour le super admin, sélectionner l'entreprise et rediriger vers le dashboard admin
    setSelectedCompany(company);
    // Petite attente pour s'assurer que le store est mis à jour
    await new Promise(resolve => setTimeout(resolve, 50));
    navigate('/dashboard/admin');
  };

  const handleNewCompany = () => {
    navigate('/companies/new');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des entreprises...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Entreprises</h1>
          <p className="text-muted-foreground">Gestion des entreprises</p>
        </div>
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
          <p className="text-destructive">Erreur: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Entreprises</h1>
          <p className="text-muted-foreground">Gestion des entreprises</p>
        </div>
        <Button className="btn-primary" onClick={handleNewCompany}>
          🏢 Nouvelle Entreprise
        </Button>
      </div>

      <div className="grid gap-4 sm:gap-6">
        {companies.map((company) => (
          <Card key={company.id} className="overflow-hidden transition-all hover:shadow-lg">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <img
                    src={company.logoUrl ? `${API_BASE}${company.logoUrl}` : `${API_BASE}/uploads/default.jpg`}
                    alt={company.name}
                    className="h-12 w-12 rounded-xl object-cover shadow-lg shrink-0"
                    onError={(e) => {
                      e.target.src = `${API_BASE}/uploads/default.jpg`;
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-lg truncate">{company.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {company.address}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {company.currency} • {company.email || 'Pas d\'email'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium self-start sm:self-center ${
                    company.active
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                  }`}>
                    {company.active ? 'Active' : 'Inactive'}
                  </span>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleViewCompany(company)}
                      className="flex-1 sm:flex-none"
                      style={{
                        background: `linear-gradient(135deg, ${company.primaryColor}, ${company.secondaryColor})`
                      }}
                    >
                      Gérer
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                      ✏️ Modifier
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(company.id)}
                      className="flex-1 sm:flex-none"
                    >
                      🗑️ Supprimer
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}