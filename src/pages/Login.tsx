import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/authStore';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    
    try {
      // Simulate API call with mock data
      const { mockUsers } = await import('@/mocks/users');
      const { mockCompanies } = await import('@/mocks/companies');
      const { useCompanyStore } = await import('@/store/companyStore');
      
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Find user in mock data
      const foundUser = mockUsers.find(
        u => u.email === data.email && u.password === data.password
      );

      if (!foundUser) {
        throw new Error('Invalid credentials');
      }

      // Map to auth user format
      const authUser = {
        id: foundUser.id,
        email: foundUser.email,
        fullName: foundUser.fullName,
        role: foundUser.role,
        companyId: foundUser.companyId,
      };

      const mockToken = 'mock-jwt-token-' + Date.now();
      
      // Set company if user has one
      if (authUser.companyId) {
        const company = mockCompanies.find(c => c.id === authUser.companyId);
        if (company) {
          useCompanyStore.getState().setSelectedCompany(company);
        }
      }

      login(authUser, mockToken);

      toast({
        title: 'Connexion réussie',
        description: `Bienvenue ${authUser.fullName}!`,
      });

      // Redirect based on role
      if (authUser.role === 'SUPER_ADMIN') {
        navigate('/dashboard/super');
      } else if (authUser.role === 'ADMIN') {
        navigate('/dashboard/admin');
      } else {
        navigate('/dashboard/cashier');
      }
    } catch (error) {
      toast({
        title: 'Erreur de connexion',
        description: 'Email ou mot de passe incorrect',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-elegant shadow-glow"
          >
            <DollarSign className="h-8 w-8 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-foreground">PayManager</h1>
          <p className="text-muted-foreground">Gestion de paie multi-entreprise</p>
        </div>

        <Card className="card-glass shadow-xl">
          <CardHeader>
            <CardTitle>Connexion</CardTitle>
            <CardDescription>
              Connectez-vous pour accéder à votre espace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="exemple@entreprise.com"
                  className="input-elegant"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="input-elegant"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="btn-primary w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion...
                  </>
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>

            <div className="mt-6 space-y-2 rounded-lg bg-muted/50 p-4 text-xs text-muted-foreground">
              <p className="font-semibold">Comptes de test:</p>
              <p>Super Admin: super@system.com / 123456</p>
              <p>Admin Ent. A: admin@entreprise-a.com / 123456</p>
              <p>Caissier Ent. A: cashier@entreprise-a.com / 123456</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
