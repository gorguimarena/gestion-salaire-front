import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { payrunsApi } from '../../api/payruns';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/use-toast';
import { createPayRunSchema } from '../../schemas/index';

export default function PayrunForm() {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    periodStart: '',
    periodEnd: '',
    type: 'MONTHLY'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateForm = () => {
    try {
      const validatedData = createPayRunSchema.parse({
        periodStart: formData.periodStart,
        periodEnd: formData.periodEnd,
        type: formData.type,
        companyId: user?.companyId,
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
      const payrunData = {
        periodStart: formData.periodStart,
        periodEnd: formData.periodEnd,
        type: formData.type,
        companyId: user?.companyId,
      };

      await payrunsApi.create(payrunData);

      toast({
        title: 'Payrun créé',
        description: 'Le payrun a été créé avec succès',
      });
      navigate('/payruns');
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
        <h1 className="text-3xl font-bold">Nouveau Payrun</h1>
        <p className="text-muted-foreground">Créer un nouveau cycle de paie</p>
      </div>

      <Card className="card-glass max-w-2xl">
        <CardHeader>
          <CardTitle>Informations du payrun</CardTitle>
          <CardDescription>
            Définissez la période et le type de payrun
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="periodStart">Date de début *</Label>
              <Input
                id="periodStart"
                type="date"
                value={formData.periodStart}
                onChange={(e) => handleChange('periodStart', e.target.value)}
                className={errors.periodStart ? 'border-destructive' : ''}
              />
              {errors.periodStart && <p className="text-sm text-destructive">{errors.periodStart}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="periodEnd">Date de fin *</Label>
              <Input
                id="periodEnd"
                type="date"
                value={formData.periodEnd}
                onChange={(e) => handleChange('periodEnd', e.target.value)}
                className={errors.periodEnd ? 'border-destructive' : ''}
              />
              {errors.periodEnd && <p className="text-sm text-destructive">{errors.periodEnd}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type de payrun *</Label>
              <select
                id="type"
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${errors.type ? 'border-destructive' : 'border-input'}`}
              >
                <option value="DAILY">Quotidien</option>
                <option value="WEEKLY">Hebdomadaire</option>
                <option value="MONTHLY">Mensuel</option>
              </select>
              {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/payruns')}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Création...' : 'Créer le payrun'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}