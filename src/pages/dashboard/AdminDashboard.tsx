import { motion } from 'framer-motion';
import { Users, DollarSign, FileText, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const stats = [
  {
    title: 'Employés Actifs',
    value: '45',
    change: '+3 ce mois',
    icon: Users,
    color: 'text-primary',
  },
  {
    title: 'Masse Salariale',
    value: '€42.5k',
    change: 'Ce mois',
    icon: DollarSign,
    color: 'text-success',
  },
  {
    title: 'Bulletins à valider',
    value: '12',
    change: '8 en cours',
    icon: FileText,
    color: 'text-warning',
  },
  {
    title: 'Taux de traitement',
    value: '92%',
    change: '+5% vs mois dernier',
    icon: TrendingUp,
    color: 'text-secondary',
  },
];

const recentPayslips = [
  { id: 1, employee: 'Jean Dupont', amount: '€2,450', status: 'approved' },
  { id: 2, employee: 'Marie Martin', amount: '€2,800', status: 'pending' },
  { id: 3, employee: 'Pierre Dubois', amount: '€2,350', status: 'draft' },
  { id: 4, employee: 'Sophie Bernard', amount: '€3,100', status: 'approved' },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
        <p className="text-muted-foreground">
          Gestion des employés et bulletins de paie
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
            {recentPayslips.map((payslip, index) => (
              <motion.div
                key={payslip.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                    {payslip.employee.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{payslip.employee}</h3>
                    <p className="text-sm text-muted-foreground">
                      {payslip.amount}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    payslip.status === 'approved'
                      ? 'badge-success'
                      : payslip.status === 'pending'
                      ? 'badge-warning'
                      : 'badge-info'
                  }`}
                >
                  {payslip.status === 'approved' && 'Approuvé'}
                  {payslip.status === 'pending' && 'En attente'}
                  {payslip.status === 'draft' && 'Brouillon'}
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
