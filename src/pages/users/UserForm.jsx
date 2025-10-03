import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card.jsx";
import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import { Label } from "../../components/ui/label.jsx";
import { companiesApi } from "../../api/companies";
import { usersApi } from "../../api/users";
import { rolesApi } from "../../api/roles";
import { useAuthStore } from "../../store/authStore";
import { useToast } from "../../hooks/use-toast";
import { registerSchema } from "../../schemas/index";

export default function UserForm() {
  const { companyId } = useParams();
  const { user } = useAuthStore();
  const [companies, setCompanies] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    roleId: "",
    companyId: companyId || (user?.role === "ADMIN" ? user.companyId : ""),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {
        // Charger les rôles depuis l'API
        const rolesData = await rolesApi.getAll();
        let availableRoles = rolesData.data.roles;

        // Filtrer les rôles selon le rôle de l'utilisateur
        if (user?.role === "ADMIN") {
          // ADMIN ne peut pas créer de SUPER_ADMIN
          availableRoles = availableRoles.filter(role => role.name !== "SUPER_ADMIN");
        }

        setRoles(availableRoles);

        // Charger les entreprises si c'est un super admin
        if (user?.role === "SUPER_ADMIN") {
          const companiesData = await companiesApi.getAll();
          setCompanies(companiesData);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        // Fallback aux rôles statiques si l'API échoue
        let fallbackRoles = [
          { id: "super-admin-id", name: "SUPER_ADMIN" },
          { id: "admin-id", name: "ADMIN" },
          { id: "cashier-id", name: "CASHIER" },
        ];

        // Filtrer aussi les rôles de fallback
        if (user?.role === "ADMIN") {
          fallbackRoles = fallbackRoles.filter(role => role.name !== "SUPER_ADMIN");
        }

        setRoles(fallbackRoles);
        toast({
          title: "Erreur",
          description: "Erreur lors du chargement des données",
          variant: "destructive",
        });
      } finally {
        setLoadingData(false);
      }
    };

    // Lancer uniquement si user est défini
    if (user) {
      fetchData();
    }
  }, [user]); // dépend uniquement de l'utilisateur

  const validateForm = () => {
    try {
      // Préparer les données selon le rôle
      const dataToValidate = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        roleId: formData.roleId,
        companyId: user?.role === "SUPER_ADMIN" ? formData.companyId : user?.companyId,
      };

      // Validation avec Zod
      const validatedData = registerSchema.parse(dataToValidate);

      setErrors({});
      return true;
    } catch (error) {
      const newErrors = {};
      error.errors.forEach((err) => {
        const field = err.path[0];
        newErrors[field] = err.message;
      });
      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const userData = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        roleId: formData.roleId,
        companyId: user?.role === "SUPER_ADMIN" ? formData.companyId : user?.companyId,
      };

      if (user?.role === "SUPER_ADMIN") {
        await usersApi.create(userData);
      } else if (user?.role === "ADMIN" && user.companyId) {
        await usersApi.createForCompany(user.companyId, {
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          roleId: formData.roleId,
        });
      }

      toast({
        title: "Utilisateur créé",
        description: "L'utilisateur a été créé avec succès",
      });
      navigate("/users");
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors de la création",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Nouvel Utilisateur</h1>
        <p className="text-muted-foreground">
          {user?.role === "SUPER_ADMIN"
            ? "Créer un nouvel utilisateur pour une entreprise"
            : "Créer un nouvel utilisateur pour votre entreprise"
          }
        </p>
      </div>

      <Card className="card-glass max-w-2xl">
        <CardHeader>
          <CardTitle>Informations de l'utilisateur</CardTitle>
          <CardDescription>
            {user?.role === "SUPER_ADMIN"
              ? "Remplissez les informations du nouvel utilisateur et sélectionnez son entreprise"
              : "Remplissez les informations du nouvel utilisateur pour votre entreprise"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nom complet *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="Ex: Jean Dupont"
                className={errors.fullName ? "border-destructive" : ""}
              />
              {errors.fullName && (
                <p className="text-sm text-destructive">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="utilisateur@entreprise.com"
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="••••••••"
                className={errors.password ? "border-destructive" : ""}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleId">Rôle *</Label>
              <select
                id="roleId"
                value={formData.roleId}
                onChange={(e) => handleChange("roleId", e.target.value)}
                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
                  errors.roleId ? "border-destructive" : "border-input"
                }`}
              >
                <option value="">Sélectionner un rôle</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name === "SUPER_ADMIN"
                      ? "Super Admin"
                      : role.name === "ADMIN"
                      ? "Administrateur"
                      : role.name === "CASHIER"
                      ? "Caissier"
                      : role.name}
                  </option>
                ))}
              </select>
              {errors.roleId && (
                <p className="text-sm text-destructive">{errors.roleId}</p>
              )}
            </div>

            {user?.role === "SUPER_ADMIN" && (
              <div className="space-y-2">
                <Label htmlFor="companyId">Entreprise *</Label>
                <select
                  id="companyId"
                  value={formData.companyId}
                  onChange={(e) => handleChange("companyId", e.target.value)}
                  className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
                    errors.companyId ? "border-destructive" : "border-input"
                  }`}
                >
                  <option value="">Sélectionner une entreprise</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
                {errors.companyId && (
                  <p className="text-sm text-destructive">{errors.companyId}</p>
                )}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/users")}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Création..." : "Créer l'utilisateur"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
