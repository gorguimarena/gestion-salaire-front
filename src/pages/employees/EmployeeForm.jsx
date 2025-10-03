import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { employeesApi } from '../../api/employees';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/use-toast';
import { createEmployeeSchema } from '../../schemas/index';

export default function EmployeeForm() {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    fullName: '',
    position: '',
    contractType: 'DAILY',
    salaryOrRate: '',
    bankDetails: '',
    email: '',
    phone: '',
    hireDate: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateForm = () => {
    try {
      const validatedData = createEmployeeSchema.parse({
        fullName: formData.fullName,
        position: formData.position || null,
        contractType: formData.contractType,
        salaryOrRate: parseFloat(formData.salaryOrRate),
        bankDetails: formData.bankDetails || null,
        email: formData.email || null,
        phone: formData.phone || null,
        hireDate: formData.hireDate || null,
      });

      setErrors({});
      return true;
    } catch (error) {
      const newErrors = {};
      error.errors.forEach(err => {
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
      const employeeData = {
        fullName: formData.fullName,
        position: formData.position || null,
        contractType: formData.contractType,
        salaryOrRate: parseFloat(formData.salaryOrRate),
        bankDetails: formData.bankDetails || null,
        email: formData.email || null,
        phone: formData.phone || null,
        hireDate: formData.hireDate || null,
      };

      await employeesApi.create(employeeData);

      toast({
        title: 'Employé créé',
        description: 'L\'employé a été créé avec succès',
      });
      navigate('/employees');
    } catch (error) {
      toast({
        title: 'Erreur',
        description: error.message || 'Erreur lors de la création',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Nouvel Employé</h1>
        <p className="text-muted-foreground">Créer un nouvel employé</p>
      </div>

      <Card className="card-glass max-w-2xl">
        <CardHeader>
          <CardTitle>Informations de l'employé</CardTitle>
          <CardDescription>
            Remplissez les informations du nouvel employé
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Nom complet *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="Ex: Jean Dupont"
                className={errors.fullName ? 'border-destructive' : ''}
              />
              {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Poste</Label>
              <Input
                id="position"
                value={formData.position}
                onChange={(e) => handleChange('position', e.target.value)}
                placeholder="Ex: Développeur"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contractType">Type de contrat *</Label>
              <select
                id="contractType"
                value={formData.contractType}
                onChange={(e) => handleChange('contractType', e.target.value)}
                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${errors.contractType ? 'border-destructive' : 'border-input'}`}
              >
                <option value="DAILY">Journalier</option>
                <option value="FIXED">Fixe</option>
                <option value="FEE">Honoraires</option>
                <option value="HOURLY">Horaire</option>
              </select>
              {errors.contractType && <p className="text-sm text-destructive">{errors.contractType}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="salaryOrRate">Salaire/Taux *</Label>
              <Input
                id="salaryOrRate"
                type="number"
                value={formData.salaryOrRate}
                onChange={(e) => handleChange('salaryOrRate', e.target.value)}
                placeholder="Ex: 50000"
                className={errors.salaryOrRate ? 'border-destructive' : ''}
              />
              {errors.salaryOrRate && <p className="text-sm text-destructive">{errors.salaryOrRate}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bankDetails">Détails bancaires</Label>
              <Input
                id="bankDetails"
                value={formData.bankDetails}
                onChange={(e) => handleChange('bankDetails', e.target.value)}
                placeholder="IBAN ou numéro de compte"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="employe@entreprise.com"
                className={errors.email ? 'border-destructive' : ''}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+221 XX XXX XX XX"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hireDate">Date d'embauche</Label>
              <Input
                id="hireDate"
                type="date"
                value={formData.hireDate}
                onChange={(e) => handleChange('hireDate', e.target.value)}
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/employees')}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Création...' : 'Créer l\'employé'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}