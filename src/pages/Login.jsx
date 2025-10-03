import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button.jsx";
import { Input } from "../components/ui/input.jsx";
import { Label } from "../components/ui/label.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card.jsx";
import { useToast } from "../hooks/use-toast";
import { useAuthStore } from "../store/authStore";
import { authApi } from "../api/auth";
import { useCompanyStore } from "../store/companyStore";
import { companiesApi } from "../api/companies";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuthStore();

  const validateForm = () => {
    const newErrors = {};
    if (!email) newErrors.email = "Email requis";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email invalide";
    if (!password) newErrors.password = "Mot de passe requis";
    else if (password.length < 6)
      newErrors.password =
        "Le mot de passe doit contenir au moins 6 caractères";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const response = await authApi.login({ email, password });
      const { user, token } = response;

      // Set company if user has one
      if (user.companyId) {
        const company = await companiesApi.getById(user.companyId);
        if (company) {
          useAuthStore.getState().setSelectedCompany(company);
        }
      }

      login(user, token);

      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${user.fullName}!`,
      });

      console.log(user.role);

      // Redirect based on role and employee status
      if (user.role === "SUPER_ADMIN") {
        navigate("/dashboard/super");
      } else if (user.role === "ADMIN") {
        navigate("/dashboard/admin");
      } else if (user.role === "VIGILE") {
        navigate("/dashboard/vigile");
      } else {
        // Check if user is an employee (has contractType)
        if (user.contractType) {
          navigate("/dashboard/employee");
        } else {
          navigate("/dashboard/cashier");
        }
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Une erreur est survenue";
      const statusCode = error.response?.status;

      if (statusCode === 401) {
        if (errorMessage.includes("Utilisateur")) {
          setErrors({ email: "Utilisateur non trouvé" });
        } else if (errorMessage.includes("Mot de passe")) {
          setErrors({ password: "Mot de passe incorrect" });
        } else {
          toast({
            title: "Erreur de connexion",
            description: errorMessage,
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Erreur serveur",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-elegant shadow-glow">
            <span className="text-2xl">💰</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">PayManager</h1>
          <p className="text-muted-foreground">
            Gestion de paie multi-entreprise
          </p>
        </div>

        <Card className="card-glass shadow-xl">
          <CardHeader>
            <CardTitle>Connexion</CardTitle>
            <CardDescription>
              Connectez-vous pour accéder à votre espace
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="exemple@entreprise.com"
                  className="input-elegant"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="input-elegant"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              <Button
                type="submit"
                className="btn-primary w-full"
                disabled={isLoading}
              >
                {isLoading ? "Connexion..." : "Se connecter"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
