import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { paymentsApi } from '../../api/payments';
import { employeesApi } from '../../api/employees';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/use-toast';
import { createPaymentSchema } from '../../schemas/index';

export default function PaymentForm() {
  const { user } = useAuthStore();
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: '',
    amount: '',
    mode: 'CASH',
    note: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchEmployees = async () => {
      if (user?.companyId) {
        try {
          const data = await employeesApi.getAll(user.companyId);
          setEmployees(data);
        } catch (error) {
          console.error('Error fetching employees:', error);
        }
      }
    };

    fetchEmployees();
  }, [user]);

  const validateForm = () => {
    try {
      const validatedData = createPaymentSchema.parse({
        employeeId: formData.employeeId,
        amount: parseFloat(formData.amount),
        mode: formData.mode,
        note: formData.note || undefined,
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
      const paymentData = {
        employeeId: formData.employeeId,
        amount: parseFloat(formData.amount),
        mode: formData.mode,
        note: formData.note || undefined,
      };

      await paymentsApi.create(paymentData);

      toast({
        title: 'Paiement créé',
        description: 'Le paiement a été créé avec succès',
      });
      navigate('/payments');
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
        <h1 className="text-3xl font-bold">Nouveau Paiement</h1>
        <p className="text-muted-foreground">Enregistrer un nouveau paiement</p>
      </div>

      <Card className="card-glass max-w-2xl">
        <CardHeader>
          <CardTitle>Informations du paiement</CardTitle>
          <CardDescription>
            Remplissez les détails du paiement
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="employeeId">Employé *</Label>
              <select
                id="employeeId"
                value={formData.employeeId}
                onChange={(e) => handleChange('employeeId', e.target.value)}
                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${errors.employeeId ? 'border-destructive' : 'border-input'}`}
              >
                <option value="">Sélectionner un employé</option>
                {employees.map(employee => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName} - {employee.position}
                  </option>
                ))}
              </select>
              {errors.employeeId && <p className="text-sm text-destructive">{errors.employeeId}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Montant *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                placeholder="Ex: 50000.00"
                className={errors.amount ? 'border-destructive' : ''}
              />
              {errors.amount && <p className="text-sm text-destructive">{errors.amount}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mode">Mode de paiement *</Label>
              <select
                id="mode"
                value={formData.mode}
                onChange={(e) => handleChange('mode', e.target.value)}
                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${errors.mode ? 'border-destructive' : 'border-input'}`}
              >
                <option value="CASH">Espèces</option>
                <option value="BANK_TRANSFER">Virement bancaire</option>
                <option value="ORANGE_MONEY">Orange Money</option>
                <option value="WAVE">Wave</option>
                <option value="OTHER">Autre</option>
              </select>
              {errors.mode && <p className="text-sm text-destructive">{errors.mode}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="note">Note</Label>
              <Input
                id="note"
                value={formData.note}
                onChange={(e) => handleChange('note', e.target.value)}
                placeholder="Note optionnelle"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/payments')}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Création...' : 'Créer le paiement'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}