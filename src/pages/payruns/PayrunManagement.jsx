import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Pagination } from '../../components/ui/pagination.jsx';
import { useAuthStore } from '../../store/authStore';
import { useCompanyStore } from '../../store/companyStore';
import { payrunsApi, payslipsApi } from '../../api/payruns';

export default function PayrunManagement() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  const navigate = useNavigate();
  const [payruns, setPayruns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);

  const companyId = user?.companyId || selectedCompany?.id;

  useEffect(() => {
    const fetchPayruns = async () => {
      setLoading(true);
      setError(null);
      try {
        let data = [];
        
        if (user?.role === "SUPER_ADMIN") {
          if (selectedCompany?.id) {
            // Super admin with selected company - show payruns from that company
            console.log('Fetching payruns for company:', selectedCompany.id);
            const allPayruns = await payrunsApi.getAll();
            console.log('All payruns fetched:', allPayruns);
            // Filter by company
            data = allPayruns.filter(payrun => payrun.companyId === selectedCompany.id);
            console.log('Filtered payruns for company:', data);
          } else {
            // Super admin without selected company - show empty list
            console.log('Super admin - no company selected, showing empty list');
            data = [];
          }
        } else if (user?.companyId) {
          // Admin or Cashier - show payruns from their company
          console.log('Fetching payruns for user company:', user.companyId);
          const allPayruns = await payrunsApi.getAll();
          data = allPayruns.filter(payrun => payrun.companyId === user.companyId);
          console.log('Payruns for user company:', data);
        } else {
          data = [];
        }

        // Filter payruns based on user role
        let filteredData = data || [];
        if (user?.role === 'CASHIER') {
          // CASHIER only sees APPROVED payruns
          filteredData = filteredData.filter(payrun => payrun.status === 'APPROVED');
          console.log('Cashier filtered payruns (APPROVED only):', filteredData);
        }

        console.log('Final payruns to display:', filteredData);
        setPayruns(filteredData);
        setCurrentPage(1); // Reset to first page when data changes
      } catch (err) {
        console.error('Error fetching payruns:', err);
        setError(err.message || 'Failed to fetch payruns');
        setPayruns([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPayruns();
    }
  }, [user, selectedCompany]);

  const handleApprovePayrun = async (payrunId) => {
    try {
      await payrunsApi.approve(payrunId);
      // Refresh payruns
      const data = await payrunsApi.getAll(companyId);

      // Re-apply filtering for CASHIER
      let filteredData = data;
      if (user?.role === 'CASHIER') {
        filteredData = data.filter(payrun => payrun.status === 'APPROVED');
      }

      setPayruns(filteredData);
    } catch (err) {
      setError(err.message || 'Failed to approve payrun');
    }
  };

  // Pagination logic
  const totalItems = payruns.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPayruns = payruns.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des payruns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Payruns</h1>
          <p className="text-muted-foreground">
            {user?.role === "SUPER_ADMIN"
              ? selectedCompany?.name
                ? `Payruns de ${selectedCompany.name}`
                : "Sélectionnez une entreprise pour voir les payruns"
              : selectedCompany?.name || 'Gestion des périodes de paie'}
          </p>
        </div>
        {(user?.role === 'ADMIN' || (user?.role === 'SUPER_ADMIN' && selectedCompany?.id)) && (
          <Button
            className="btn-primary"
            onClick={() => navigate('/payruns/new')}
          >
            💰 Nouveau Payrun
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid gap-4">
          {currentPayruns.length === 0 ? (
            <Card className="card-glass">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">
                  {user?.role === "SUPER_ADMIN" && !selectedCompany?.id
                    ? "Sélectionnez une entreprise pour voir les payruns"
                    : "Aucun payrun trouvé"}
                </p>
              </CardContent>
            </Card>
          ) : (
            currentPayruns.map((payrun) => (
              <Card key={payrun.id} className="card-glass">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">
                        Payrun {payrun.type} - {new Date(payrun.periodStart).toLocaleDateString('fr-FR')}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Période: {new Date(payrun.periodStart).toLocaleDateString('fr-FR')} - {new Date(payrun.periodEnd).toLocaleDateString('fr-FR')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Employés: {payrun.payslips?.length || 0} payslips
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        payrun.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        payrun.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' :
                        payrun.status === 'CLOSED' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {payrun.status === 'DRAFT' ? 'Brouillon' :
                         payrun.status === 'APPROVED' ? 'Approuvé' :
                         payrun.status === 'CLOSED' ? 'Fermé' : payrun.status}
                      </span>
                      {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && payrun.status === 'DRAFT' && (
                        <Button size="sm" variant="outline" onClick={() => handleApprovePayrun(payrun.id)}>
                          ✅ Approuver
                        </Button>
                      )}
                      {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                        <>
                          <Button size="sm" variant="outline">
                            📄 Détails
                          </Button>
                          {payrun.status === 'DRAFT' && (
                            <Button size="sm" variant="destructive">
                              🗑️ Supprimer
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            className="mt-6"
          />
        )}
      </div>
    </div>
  );
}