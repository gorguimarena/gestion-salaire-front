import { motion } from 'framer-motion';
import { Users, DollarSign, FileText, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useCompanyStore } from '@/store/companyStore';
import { mockEmployees } from '@/mocks/employees';
import { mockPayslips, mockPayRuns } from '@/mocks/payruns';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { selectedCompany } = useCompanyStore();
  
  const companyId = user?.companyId || selectedCompany?.id;
  
  const employees = mockEmployees.filter(e => e.companyId === companyId);
  const activeEmployees = employees.filter(e => e.active);
  const payslips = mockPayslips.filter(ps => ps.companyId === companyId);
  const payruns = mockPayRuns.filter(pr => pr.companyId === companyId);
  
  const pendingPayslips = payslips.filter(ps => ps.status === 'PENDING' || ps.status === 'DRAFT');
  
  const totalSalary = payslips
    .filter(ps => ps.status === 'APPROVED' || ps.status === 'PAID')
    .reduce((sum, ps) => sum + ps.netPay, 0);

  const currency = selectedCompany?.currency || 'FCFA';
  
  const formatCurrency = (amount: number) => {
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
      icon: Users,
      color: 'text-primary',
    },
    {
      title: 'Masse Salariale',
      value: `${formatCurrency(totalSalary)} ${currency}`,
      change: `${payruns.length} payruns`,
      icon: DollarSign,
      color: 'text-success',
    },
    {
      title: 'Bulletins à valider',
      value: pendingPayslips.length.toString(),
      change: `${payslips.length} total`,
      icon: FileText,
      color: 'text-warning',
    },
    {
      title: 'Taux de traitement',
      value: payslips.length > 0 ? `${Math.round((payslips.filter(ps => ps.status === 'PAID').length / payslips.length) * 100)}%` : '0%',
      change: 'Bulletins payés',
      icon: TrendingUp,
      color: 'text-secondary',
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'PAID':
        return 'badge-success';
      case 'PENDING':
      case 'PARTIAL':
        return 'badge-warning';
      default:
        return 'badge-info';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'Approuvé';
      case 'PAID': return 'Payé';
      case 'PENDING': return 'En attente';
      case 'PARTIAL': return 'Partiel';
      case 'DRAFT': return 'Brouillon';
      default: return status;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
        <p className="text-muted-foreground">
          {selectedCompany?.name || 'Gestion des employés et bulletins de paie'}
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
      <div className="grid gap-4 md:grid-cols-3">
        <Button className="btn-primary h-24">
          <Users className="mr-2 h-5 w-5" />
          Nouvel Employé
        </Button>
        <Button className="btn-secondary h-24">
          <DollarSign className="mr-2 h-5 w-5" />
          Créer PayRun
        </Button>
        <Button variant="outline" className="h-24">
          <FileText className="mr-2 h-5 w-5" />
          Générer Bulletins
        </Button>
      </div>

      {/* Recent Employees */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Employés</CardTitle>
          <CardDescription>
            Liste des employés de l'entreprise
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {employees.slice(0, 5).map((employee, index) => (
              <motion.div
                key={employee.id}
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
                      {employee.position} • {employee.contractType}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-medium">
                    {formatCurrency(employee.salaryOrRate)} {currency}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      employee.active ? 'badge-success' : 'badge-warning'
                    }`}
                  >
                    {employee.active ? 'Actif' : 'Inactif'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Payslips */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Bulletins de Paie Récents</CardTitle>
          <CardDescription>
            Derniers bulletins générés ou en attente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {payslips.slice(0, 5).map((payslip, index) => {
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
                        Net: {formatCurrency(payslip.netPay)} {currency}
                      </p>
                    </div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs ${getStatusBadge(payslip.status)}`}>
                    {getStatusLabel(payslip.status)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
