import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Input } from '../../components/ui/input.jsx';
import { Label } from '../../components/ui/label.jsx';
import { companiesApi } from '../../api/companies';
import { useToast } from '../../hooks/use-toast';

export default function CompanyForm() {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    currency: 'Fcfa',
    primaryColor: '#1E40AF',
    secondaryColor: '#2563EB',
    adminEmail: '',
    adminPassword: '',
    adminFullName: ''
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
    if (!formData.adminEmail.trim()) newErrors.adminEmail = 'L\'email de l\'admin est requis';
    else if (!/\S+@\S+\.\S+/.test(formData.adminEmail)) newErrors.adminEmail = 'Email invalide';
    if (!formData.adminPassword.trim()) newErrors.adminPassword = 'Le mot de passe de l\'admin est requis';
    if (formData.adminPassword.length < 8) newErrors.adminPassword = 'Le mot de passe doit contenir au moins 8 caractères';
    if (!formData.adminFullName.trim()) newErrors.adminFullName = 'Le nom complet de l\'admin est requis';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const formDataToSend = new FormData();

      // Add text fields
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });

      // Add logo file if selected
      if (logoFile) {
        formDataToSend.append('logo', logoFile);
      }

      await companiesApi.create(formDataToSend);
      toast({
        title: 'Entreprise créée',
        description: 'L\'entreprise a été créée avec succès',
      });
      navigate('/companies');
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => setLogoPreview(e.target.result);
      reader.readAsDataURL(file);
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
        <h1 className="text-3xl font-bold">Nouvelle Entreprise</h1>
        <p className="text-muted-foreground">Créer une nouvelle entreprise</p>
      </div>

      <Card className="card-glass max-w-2xl">
        <CardHeader>
          <CardTitle>Informations de l'entreprise</CardTitle>
          <CardDescription>
            Remplissez les informations de base de l'entreprise
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de l'entreprise *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Ex: TechCorp SA"
                  className={errors.name ? 'border-destructive' : ''}
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Logo de l'entreprise</Label>
                <Input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
                />
                {logoPreview && (
                  <div className="mt-2">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="123 Rue de la Technologie, Dakar, Sénégal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency">Devise</Label>
                <select
                  id="currency"
                  value={formData.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="Fcfa">Fcfa</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Couleur primaire</Label>
                <div className="flex gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={formData.primaryColor}
                    onChange={(e) => handleChange('primaryColor', e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={formData.primaryColor}
                    onChange={(e) => handleChange('primaryColor', e.target.value)}
                    placeholder="#1E40AF"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondaryColor">Couleur secondaire</Label>
                <div className="flex gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={formData.secondaryColor}
                    onChange={(e) => handleChange('secondaryColor', e.target.value)}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={formData.secondaryColor}
                    onChange={(e) => handleChange('secondaryColor', e.target.value)}
                    placeholder="#2563EB"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>


            <div className="space-y-4">
              <h3 className="text-lg font-medium">Administrateur de l'entreprise</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="adminFullName">Nom complet de l'admin *</Label>
                  <Input
                    id="adminFullName"
                    value={formData.adminFullName}
                    onChange={(e) => handleChange('adminFullName', e.target.value)}
                    placeholder="Ex: Jean Dupont"
                    className={errors.adminFullName ? 'border-destructive' : ''}
                  />
                  {errors.adminFullName && <p className="text-sm text-destructive">{errors.adminFullName}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminEmail">Email de l'admin *</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    value={formData.adminEmail}
                    onChange={(e) => handleChange('adminEmail', e.target.value)}
                    placeholder="admin@entreprise.com"
                    className={errors.adminEmail ? 'border-destructive' : ''}
                  />
                  {errors.adminEmail && <p className="text-sm text-destructive">{errors.adminEmail}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminPassword">Mot de passe de l'admin *</Label>
                <Input
                  id="adminPassword"
                  type="password"
                  value={formData.adminPassword}
                  onChange={(e) => handleChange('adminPassword', e.target.value)}
                  placeholder="••••••••"
                  className={errors.adminPassword ? 'border-destructive' : ''}
                />
                {errors.adminPassword && <p className="text-sm text-destructive">{errors.adminPassword}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/companies')}
                disabled={isLoading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? 'Création...' : 'Créer l\'entreprise'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}