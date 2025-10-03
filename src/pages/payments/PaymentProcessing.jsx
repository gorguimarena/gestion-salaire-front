import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Pagination } from '../../components/ui/pagination.jsx';
import { useAuthStore } from '../../store/authStore';
import { useCompanyStore } from '../../store/companyStore';
import { paymentsApi } from '../../api/payments';
import { payslipsApi } from '../../api/payruns';
import { employeesApi } from '../../api/employees';

export default function PaymentProcessing() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  const [payslips, setPayslips] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'paid'
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const companyId = user?.companyId || selectedCompany?.id;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let payslipsData = [];
        let employeesData = [];

        if (user?.role === "SUPER_ADMIN") {
          if (selectedCompany?.id) {
            // Super admin with selected company - show data from that company
            const [payslips, employees] = await Promise.all([
              payslipsApi.getAll(),
              employeesApi.getAll(selectedCompany.id)
            ]);
            // Filter payslips by company employees
            const companyEmployeeIds = employees.map(emp => emp.id);
            payslipsData = payslips.filter(payslip => companyEmployeeIds.includes(payslip.employeeId));
            employeesData = employees;
          } else {
            // Super admin without selected company - show empty data
            payslipsData = [];
            employeesData = [];
          }
        } else if (user?.companyId) {
          // Admin or Cashier - show data from their company
          const [payslips, employees] = await Promise.all([
            payslipsApi.getAll(),
            employeesApi.getAll(user.companyId)
          ]);
          payslipsData = payslips;
          employeesData = employees;
        }

        setPayslips(payslipsData);
        setEmployees(employeesData);
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, selectedCompany]);

  // Helper function to calculate payment status
  const getPaymentStatus = (payslip) => {
    const totalPaid = payslip.payments?.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0) || 0;
    const netPay = parseFloat(payslip.netPay || 0);
    
    if (totalPaid >= netPay) return 'paid';
    if (totalPaid > 0) return 'partial';
    return 'pending';
  };

  // Filter payslips from approved payruns based on selected filter
  const filteredPayslips = payslips.filter(payslip => {
    // Only show payslips from approved payruns
    if (payslip.payRun?.status !== 'APPROVED') return false;
    
    if (filter === 'all') return true;
    
    const status = getPaymentStatus(payslip);
    if (filter === 'pending') return status === 'pending' || status === 'partial';
    if (filter === 'paid') return status === 'paid';
    
    return true;
  });

  // Pagination logic
  const totalItems = filteredPayslips.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPayslips = filteredPayslips.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Reset to first page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const handlePayment = async (payslipId, amount) => {
    try {
      const payslip = payslips.find(p => p.id === payslipId);
      if (!payslip) return;

      await paymentsApi.create({
        payslipId,
        employeeId: payslip.employeeId,
        amount: parseFloat(amount),
        mode: 'CASH', // Default mode
        note: `Paiement de ${amount} FCFA effectué par ${user?.fullName || 'Caissier'}`
      });
      
      // Refresh data
      const payslipsData = await payslipsApi.getAll();
      setPayslips(payslipsData);
      
      // Show success message
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to process payment');
    }
  };

  const handleViewDetails = (payslip) => {
    setSelectedPayslip(payslip);
    setShowDetails(true);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedPayslip(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des paiements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Traitement des Paiements</h1>
          <p className="text-muted-foreground">
            {user?.role === "SUPER_ADMIN"
              ? selectedCompany?.name
                ? `Paiements de ${selectedCompany.name}`
                : "Sélectionnez une entreprise pour voir les paiements"
              : selectedCompany?.name || 'Paiements et validation des bulletins'}
          </p>
        </div>
        {user?.role === 'CASHIER' && (
          <Button className="btn-primary">
            💰 Nouveau Paiement
          </Button>
        )}
      </div>

      {error && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-4">
            <p className="text-destructive text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Bulletins de Paie - Payruns Approuvés</CardTitle>
          <CardDescription>
            Tous les bulletins de paie des payruns approuvés
          </CardDescription>
          <div className="flex gap-2 mt-4">
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
              Tous ({payslips.filter(p => p.payRun?.status === 'APPROVED').length})
            </Button>
            <Button
              size="sm"
              variant={filter === 'pending' ? 'default' : 'outline'}
              onClick={() => setFilter('pending')}
            >
              En attente ({payslips.filter(p => p.payRun?.status === 'APPROVED' && ['pending', 'partial'].includes(getPaymentStatus(p))).length})
            </Button>
            <Button
              size="sm"
              variant={filter === 'paid' ? 'default' : 'outline'}
              onClick={() => setFilter('paid')}
            >
              Payés ({payslips.filter(p => p.payRun?.status === 'APPROVED' && getPaymentStatus(p) === 'paid').length})
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentPayslips.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {user?.role === "SUPER_ADMIN" && !selectedCompany?.id
                  ? "Sélectionnez une entreprise pour voir les bulletins de paie"
                  : "Aucun bulletin trouvé pour ce filtre"}
              </p>
            ) : (
              currentPayslips.map((payslip) => {
                const employee = employees.find(e => e.id === payslip.employeeId);
                if (!employee) return null;

                // Calculate payment details
                const totalPaid = payslip.payments?.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0) || 0;
                const netPay = parseFloat(payslip.netPay || 0);
                const remainingAmount = netPay - totalPaid;
                const paymentStatus = getPaymentStatus(payslip);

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
                        <p className="text-xs text-muted-foreground">
                          Payrun: {new Date(payslip.payRun?.periodStart).toLocaleDateString('fr-FR')} - {new Date(payslip.payRun?.periodEnd).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold text-lg">
                          {netPay.toFixed(0)} {selectedCompany?.currency || 'FCFA'}
                        </p>
                        {totalPaid > 0 && (
                          <p className="text-xs text-muted-foreground">
                            Payé: {totalPaid.toFixed(0)} / Reste: {remainingAmount.toFixed(0)}
                          </p>
                        )}
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                        paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                        paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {paymentStatus === 'paid' ? 'Payé' :
                         paymentStatus === 'partial' ? 'Partiel' : 'En attente'}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(payslip)}
                      >
                        📄 Détails
                      </Button>
                      {user?.role === 'CASHIER' && remainingAmount > 0 && (
                        <Button
                          size="sm"
                          className="btn-primary"
                          onClick={() => handlePayment(payslip.id, remainingAmount)}
                        >
                          💰 Payer
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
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
        </CardContent>
      </Card>

      {/* Payslip Details Modal */}
      {showDetails && selectedPayslip && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Détails du Bulletin de Paie</CardTitle>
                <Button variant="outline" size="sm" onClick={closeDetails}>
                  ✕ Fermer
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {(() => {
                const employee = employees.find(e => e.id === selectedPayslip.employeeId);
                const totalPaid = selectedPayslip.payments?.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0) || 0;
                const netPay = parseFloat(selectedPayslip.netPay || 0);
                const remainingAmount = netPay - totalPaid;

                return (
                  <>
                    {/* Employee Info */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold text-sm text-muted-foreground">EMPLOYÉ</h4>
                        <p className="font-semibold">{employee?.fullName}</p>
                        <p className="text-sm text-muted-foreground">{employee?.position}</p>
                        <p className="text-sm text-muted-foreground">{employee?.email}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-muted-foreground">PÉRIODE</h4>
                        <p className="font-semibold">
                          {new Date(selectedPayslip.payRun?.periodStart).toLocaleDateString('fr-FR')} - {new Date(selectedPayslip.payRun?.periodEnd).toLocaleDateString('fr-FR')}
                        </p>
                        <p className="text-sm text-muted-foreground">Type: {selectedPayslip.payRun?.type}</p>
                      </div>
                    </div>

                    {/* Salary Details */}
                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3">DÉTAILS SALAIRE</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Salaire Brut</p>
                          <p className="font-semibold">{parseFloat(selectedPayslip.gross || 0).toFixed(0)} FCFA</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Salaire Net</p>
                          <p className="font-semibold">{netPay.toFixed(0)} FCFA</p>
                        </div>
                        {selectedPayslip.daysWorked && (
                          <div>
                            <p className="text-sm text-muted-foreground">Jours Travaillés</p>
                            <p className="font-semibold">{selectedPayslip.daysWorked}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payment Status */}
                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-sm text-muted-foreground mb-3">STATUT PAIEMENT</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Montant Total</p>
                          <p className="font-semibold">{netPay.toFixed(0)} FCFA</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Montant Payé</p>
                          <p className="font-semibold text-green-600">{totalPaid.toFixed(0)} FCFA</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Reste à Payer</p>
                          <p className="font-semibold text-red-600">{remainingAmount.toFixed(0)} FCFA</p>
                        </div>
                      </div>
                    </div>

                    {/* Payment History */}
                    {selectedPayslip.payments && selectedPayslip.payments.length > 0 && (
                      <div className="border-t pt-4">
                        <h4 className="font-semibold text-sm text-muted-foreground mb-3">HISTORIQUE PAIEMENTS</h4>
                        <div className="space-y-2">
                          {selectedPayslip.payments.map((payment, index) => (
                            <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                              <div>
                                <p className="font-semibold">{parseFloat(payment.amount).toFixed(0)} FCFA</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(payment.createdAt).toLocaleDateString('fr-FR')} - {payment.mode}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground">{payment.note}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    {user?.role === 'CASHIER' && remainingAmount > 0 && (
                      <div className="border-t pt-4 flex gap-2">
                        <Button
                          className="btn-primary flex-1"
                          onClick={() => {
                            handlePayment(selectedPayslip.id, remainingAmount);
                            closeDetails();
                          }}
                        >
                          💰 Payer le Reste ({remainingAmount.toFixed(0)} FCFA)
                        </Button>
                      </div>
                    )}
                  </>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}