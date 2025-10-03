import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Pagination } from '../../components/ui/pagination.jsx';
import { useAuthStore } from '../../store/authStore';
import { useCompanyStore } from '../../store/companyStore';
import { employeesApi } from '../../api/employees';
import { payslipsApi } from '../../api/payruns';
import { paymentsApi } from '../../api/payments';

export default function EmployeeManagement() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [employeePayslips, setEmployeePayslips] = useState([]);
  const [employeePayments, setEmployeePayments] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const companyId = user?.companyId || selectedCompany?.id;

  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      setError(null);
      try {
        let data;
        if (user?.role === "SUPER_ADMIN") {
          if (selectedCompany?.id) {
            // Super admin with selected company - show employees from that company
            console.log('Fetching employees for company:', selectedCompany.id);
            data = await employeesApi.getAll(selectedCompany.id);
            console.log('Employees fetched for company:', data);
          } else {
            // Super admin without selected company - show empty list
            data = [];
          }
        } else if (user?.companyId) {
          // Admin or other roles with company
          console.log('Fetching employees for user company:', user.companyId);
          data = await employeesApi.getAll(user.companyId);
        } else {
          data = [];
        }
        setEmployees(data || []);
        setCurrentPage(1); // Reset to first page when data changes
      } catch (err) {
        console.error('Error fetching employees:', err);
        setError(err.message || 'Failed to fetch employees');
        setEmployees([]); // Set empty array on error
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchEmployees();
    }
  }, [user, selectedCompany]);

  const handleToggleActive = async (id, currentActive) => {
    try {
      // Assuming there's a toggle endpoint
      setEmployees(employees.map(emp =>
        emp.id === id ? { ...emp, active: !currentActive } : emp
      ));
    } catch (err) {
      setError(err.message || 'Failed to update employee');
    }
  };

  const handleViewDetails = async (employee) => {
    setSelectedEmployee(employee);
    setShowDetails(true);
    setDetailsLoading(true);
    
    try {
      // Fetch employee's payslips and payments
      const [payslipsData, paymentsData] = await Promise.all([
        payslipsApi.getAll().then(data => data.filter(p => p.employeeId === employee.id)),
        paymentsApi.getAll(employee.id)
      ]);
      
      setEmployeePayslips(payslipsData);
      setEmployeePayments(paymentsData);
    } catch (err) {
      console.error('Failed to fetch employee details:', err);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Pagination logic
  const totalItems = employees.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEmployees = employees.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedEmployee(null);
    setEmployeePayslips([]);
    setEmployeePayments([]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des employés...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Employés</h1>
          <p className="text-muted-foreground">
            {selectedCompany?.name || 'Gestion des employés'}
          </p>
        </div>
        {(user?.role === 'ADMIN' || (user?.role === 'SUPER_ADMIN' && selectedCompany?.id)) && (
          <Button className="btn-primary" onClick={() => window.location.href = '/employees/new'}>
            👤 Nouvel Employé
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid gap-4">
          {currentEmployees.length === 0 ? (
            <Card className="card-glass">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">
                  {user?.role === "SUPER_ADMIN" && !selectedCompany?.id
                    ? "Sélectionnez une entreprise pour voir les employés"
                    : "Aucun employé trouvé"}
                </p>
              </CardContent>
            </Card>
          ) : (
            currentEmployees.map((employee) => (
              <Card key={employee.id} className="card-glass">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                        {employee.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold">{employee.fullName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {employee.position} • {employee.contractType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${employee.isActive ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {employee.isActive ? 'Actif' : 'Inactif'}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(employee)}
                      >
                        📄 Détails
                      </Button>
                      {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                        <>
                          <Button size="sm" variant="outline">
                            ✏️ Modifier
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleActive(employee.id, employee.isActive)}
                          >
                            {employee.isActive ? '🔒 Désactiver' : '🔓 Activer'}
                          </Button>
                          <Button size="sm" variant="destructive">
                            🗑️ Supprimer
                          </Button>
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

      {/* Employee Details Modal */}
      {showDetails && selectedEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Détails de l'Employé</CardTitle>
                <Button variant="outline" size="sm" onClick={closeDetails}>
                  ✕ Fermer
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {detailsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {/* Employee Basic Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-elegant text-white font-bold text-xl">
                          {selectedEmployee.fullName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold">{selectedEmployee.fullName}</h3>
                          <p className="text-muted-foreground">{selectedEmployee.position}</p>
                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium mt-2 ${selectedEmployee.isActive ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {selectedEmployee.isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold text-sm text-muted-foreground">INFORMATIONS CONTACT</h4>
                        <p className="font-medium">{selectedEmployee.email}</p>
                        {selectedEmployee.phone && <p className="text-sm text-muted-foreground">{selectedEmployee.phone}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Employment Details */}
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-sm text-muted-foreground mb-4">DÉTAILS EMPLOI</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Type de Contrat</p>
                        <p className="font-semibold">{selectedEmployee.contractType}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Salaire/Taux</p>
                        <p className="font-semibold">{parseFloat(selectedEmployee.salaryOrRate || 0).toFixed(0)} FCFA</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date d'Embauche</p>
                        <p className="font-semibold">
                          {selectedEmployee.hireDate ? new Date(selectedEmployee.hireDate).toLocaleDateString('fr-FR') : 'Non spécifiée'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Payslips Summary */}
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-sm text-muted-foreground mb-4">HISTORIQUE BULLETINS DE PAIE</h4>
                    {employeePayslips.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">Aucun bulletin de paie trouvé</p>
                    ) : (
                      <div className="space-y-3">
                        {employeePayslips.slice(0, 5).map((payslip) => {
                          const totalPaid = payslip.payments?.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0) || 0;
                          const netPay = parseFloat(payslip.netPay || 0);
                          const isPaid = totalPaid >= netPay;
                          
                          return (
                            <div key={payslip.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                              <div>
                                <p className="font-semibold">
                                  {payslip.payRun ? `${new Date(payslip.payRun.periodStart).toLocaleDateString('fr-FR')} - ${new Date(payslip.payRun.periodEnd).toLocaleDateString('fr-FR')}` : 'Période non définie'}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Type: {payslip.payRun?.type || 'Non défini'} • Statut: {payslip.payRun?.status || 'Non défini'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">{netPay.toFixed(0)} FCFA</p>
                                <span className={`text-xs px-2 py-1 rounded-full ${isPaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                  {isPaid ? 'Payé' : 'Non payé'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                        {employeePayslips.length > 5 && (
                          <p className="text-sm text-muted-foreground text-center">
                            ... et {employeePayslips.length - 5} autres bulletins
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Payment Summary */}
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-sm text-muted-foreground mb-4">RÉSUMÉ PAIEMENTS</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-600">Total Bulletins</p>
                        <p className="text-2xl font-bold text-blue-800">{employeePayslips.length}</p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <p className="text-sm text-green-600">Total Payé</p>
                        <p className="text-2xl font-bold text-green-800">
                          {employeePayments.reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0).toFixed(0)} FCFA
                        </p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-purple-600">Nombre Paiements</p>
                        <p className="text-2xl font-bold text-purple-800">{employeePayments.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Payments */}
                  {employeePayments.length > 0 && (
                    <div className="border-t pt-6">
                      <h4 className="font-semibold text-sm text-muted-foreground mb-4">PAIEMENTS RÉCENTS</h4>
                      <div className="space-y-2">
                        {employeePayments.slice(0, 5).map((payment, index) => (
                          <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                            <div>
                              <p className="font-semibold">{parseFloat(payment.amount).toFixed(0)} FCFA</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(payment.createdAt).toLocaleDateString('fr-FR')} - {payment.mode}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground max-w-xs truncate">{payment.note}</p>
                          </div>
                        ))}
                        {employeePayments.length > 5 && (
                          <p className="text-sm text-muted-foreground text-center">
                            ... et {employeePayments.length - 5} autres paiements
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}