import { motion } from 'framer-motion';
import { Building2, Users, DollarSign, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { mockCompanies } from '@/mocks/companies';
import { mockEmployees } from '@/mocks/employees';
import { mockPayRuns } from '@/mocks/payruns';

export default function SuperAdminDashboard() {
  const totalEmployees = mockEmployees.length;
  const activeEmployees = mockEmployees.filter(e => e.active).length;
  const activePayRuns = mockPayRuns.filter(pr => pr.status === 'APPROVED').length;

  const stats = [
    {
      title: 'Entreprises',
      value: mockCompanies.length.toString(),
      change: `${mockCompanies.filter(c => c.active).length} actives`,
      icon: Building2,
      color: 'text-primary',
    },
    {
      title: 'Employés Total',
      value: totalEmployees.toString(),
      change: `${activeEmployees} actifs`,
      icon: Users,
      color: 'text-secondary',
    },
    {
      title: 'Payruns Actifs',
      value: activePayRuns.toString(),
      change: `${mockPayRuns.length} total`,
      icon: DollarSign,
      color: 'text-success',
    },
    {
      title: 'Entreprises Actives',
      value: '100%',
      change: 'Toutes opérationnelles',
      icon: TrendingUp,
      color: 'text-warning',
    },
  ];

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
            <Button className="btn-primary">
              <Building2 className="mr-2 h-4 w-4" />
              Nouvelle Entreprise
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockCompanies.map((company, index) => {
              const companyEmployees = mockEmployees.filter(
                e => e.companyId === company.id
              );
              const activeCount = companyEmployees.filter(e => e.active).length;

              return (
                <motion.div
                  key={company.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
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
                        {company.address} • {activeCount}/{companyEmployees.length} employés actifs
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge-success rounded-full px-3 py-1 text-xs">
                      Active
                    </span>
                    <Button size="sm" variant="outline">
                      Détails
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
