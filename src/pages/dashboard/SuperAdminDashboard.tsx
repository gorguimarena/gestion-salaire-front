import { motion } from 'framer-motion';
import { Building2, Users, DollarSign, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const stats = [
  {
    title: 'Entreprises',
    value: '12',
    change: '+2 ce mois',
    icon: Building2,
    color: 'text-primary',
  },
  {
    title: 'Employés Total',
    value: '456',
    change: '+18 ce mois',
    icon: Users,
    color: 'text-secondary',
  },
  {
    title: 'Payruns Actifs',
    value: '8',
    change: '3 en attente',
    icon: DollarSign,
    color: 'text-success',
  },
  {
    title: 'Revenus',
    value: '€125k',
    change: '+12% vs mois dernier',
    icon: TrendingUp,
    color: 'text-warning',
  },
];

const recentCompanies = [
  { id: 1, name: 'TechCorp SA', employees: 45, status: 'active' },
  { id: 2, name: 'Green Energy Ltd', employees: 32, status: 'active' },
  { id: 3, name: 'Retail Plus', employees: 78, status: 'pending' },
  { id: 4, name: 'Finance Pro', employees: 24, status: 'active' },
];

export default function SuperAdminDashboard() {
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

      {/* Recent Companies */}
      <Card className="card-glass">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Entreprises Récentes</CardTitle>
              <CardDescription>
                Dernières entreprises enregistrées
              </CardDescription>
            </div>
            <Button className="btn-primary">
              <Building2 className="mr-2 h-4 w-4" />
              Nouvelle Entreprise
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentCompanies.map((company, index) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-primary">
                    <Building2 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{company.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {company.employees} employés
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    company.status === 'active'
                      ? 'badge-success'
                      : 'badge-warning'
                  }`}
                >
                  {company.status === 'active' ? 'Active' : 'En attente'}
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
