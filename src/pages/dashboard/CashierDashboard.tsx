import { motion } from 'framer-motion';
import { DollarSign, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const stats = [
  {
    title: 'Paiements ce mois',
    value: '€38.2k',
    change: '32 paiements',
    icon: DollarSign,
    color: 'text-success',
  },
  {
    title: 'Paiements Complétés',
    value: '28',
    change: '87.5% du total',
    icon: CheckCircle,
    color: 'text-primary',
  },
  {
    title: 'En Attente',
    value: '4',
    change: 'À traiter',
    icon: Clock,
    color: 'text-warning',
  },
  {
    title: 'Taux de traitement',
    value: '94%',
    change: '+3% vs mois dernier',
    icon: TrendingUp,
    color: 'text-secondary',
  },
];

const pendingPayments = [
  {
    id: 1,
    employee: 'Jean Dupont',
    amount: '€2,450',
    dueDate: '2024-01-25',
    priority: 'high',
  },
  {
    id: 2,
    employee: 'Marie Martin',
    amount: '€2,800',
    dueDate: '2024-01-26',
    priority: 'medium',
  },
  {
    id: 3,
    employee: 'Pierre Dubois',
    amount: '€2,350',
    dueDate: '2024-01-27',
    priority: 'low',
  },
];

export default function CashierDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Caissier</h1>
        <p className="text-muted-foreground">
          Gestion des paiements et validation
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
      <div className="grid gap-4 md:grid-cols-2">
        <Button className="btn-primary h-20">
          <DollarSign className="mr-2 h-5 w-5" />
          Nouveau Paiement
        </Button>
        <Button variant="outline" className="h-20">
          <CheckCircle className="mr-2 h-5 w-5" />
          Valider Paiements
        </Button>
      </div>

      {/* Pending Payments */}
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Paiements en Attente</CardTitle>
          <CardDescription>
            Paiements à traiter par ordre de priorité
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingPayments.map((payment, index) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white font-semibold">
                    {payment.employee.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold">{payment.employee}</h3>
                    <p className="text-sm text-muted-foreground">
                      Échéance: {payment.dueDate}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-lg">{payment.amount}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      payment.priority === 'high'
                        ? 'bg-destructive/10 text-destructive border border-destructive/20'
                        : payment.priority === 'medium'
                        ? 'badge-warning'
                        : 'badge-info'
                    }`}
                  >
                    {payment.priority === 'high' && 'Urgent'}
                    {payment.priority === 'medium' && 'Moyen'}
                    {payment.priority === 'low' && 'Faible'}
                  </span>
                  <Button size="sm" className="btn-primary">
                    Traiter
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
