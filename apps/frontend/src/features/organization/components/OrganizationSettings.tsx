import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { useMediaUpload } from '@/hooks/useMediaUpload';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface Currency {
  id: number;
  name: string;
  code: string;
  symbol: string;
}

interface Tax {
  id: number;
  name: string;
  rate: string | number;
  is_default: boolean;
}

interface Organization {
  id: number;
  name: string;
  currency_id: number | null;
  currency: Currency | null;
  taxes: Tax[];
}

export function OrganizationSettings() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: organization, isLoading } = useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get<Organization>('/api/organization/settings');
      return res.data;
    },
  });

  const { data: currencies } = useQuery({
    queryKey: ['organization', 'currencies'],
    queryFn: async () => {
      const res = await api.get<Currency[]>('/api/organization/currencies');
      return res.data;
    },
  });

  const [name, setName] = useState('');
  const [currencyId, setCurrencyId] = useState<string>('');

  useEffect(() => {
    if (organization) {
      setName(organization.name);
      setCurrencyId(organization.currency_id ? String(organization.currency_id) : '');
    }
  }, [organization]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await api.put('/api/organization/settings', {
        name,
        currency_id: currencyId || null,
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('organization.settings.save_success', 'Paramètres enregistrés'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'settings'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const { uploadFile, isUploading } = useMediaUpload();

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !organization) return;

    try {
      await uploadFile({
        file,
        modelType: 'App\\Models\\Organization',
        modelId: organization.id,
        collection: 'logo',
      });
      toast.success(t('organization.settings.logo_upload_success', 'Logo téléversé avec succès'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'settings'] });
    } catch {
      toast.error(t('organization.settings.logo_upload_error', "Échec de l'envoi du logo"));
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('organization.settings.profile_title', "Profil de l'entreprise")}</CardTitle>
          <CardDescription>
            {t('organization.settings.profile_description', "Les informations de base de votre entreprise.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="orgName">{t('organization.settings.name_label', "Nom de l'entreprise")}</Label>
              <Input id="orgName" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgLogo">{t('organization.settings.logo_label', 'Logo')}</Label>
              <Input id="orgLogo" type="file" accept="image/*" onChange={handleLogoChange} disabled={isUploading} />
              {isUploading && (
                <p className="text-sm text-muted-foreground">{t('common.uploading', 'Envoi en cours...')}</p>
              )}
            </div>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? t('common.submitting', 'En cours...') : t('common.save', 'Enregistrer')}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('organization.settings.localization_title', 'Localisation & Devises')}</CardTitle>
          <CardDescription>
            {t('organization.settings.localization_description', 'Paramètres régionaux pour votre boutique.')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 max-w-xs">
            <Label htmlFor="orgCurrency">{t('organization.settings.currency_label', 'Devise')}</Label>
            <Select value={currencyId} onValueChange={setCurrencyId}>
              <SelectTrigger id="orgCurrency">
                <SelectValue placeholder={t('organization.settings.currency_placeholder', 'Sélectionner une devise')} />
              </SelectTrigger>
              <SelectContent>
                {currencies?.map((currency) => (
                  <SelectItem key={currency.id} value={String(currency.id)}>
                    {currency.name} ({currency.code} — {currency.symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? t('common.submitting', 'En cours...') : t('common.save', 'Enregistrer')}
          </Button>
        </CardContent>
      </Card>

      <TaxesCard />
    </div>
  );
}

function TaxesCard() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: taxes, isLoading } = useQuery({
    queryKey: ['organization', 'taxes'],
    queryFn: async () => {
      const res = await api.get<Tax[]>('/api/organization/taxes');
      return res.data;
    },
  });

  const [name, setNameField] = useState('');
  const [rate, setRate] = useState('');

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/api/organization/taxes', { name, rate: parseFloat(rate) });
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('organization.settings.tax_create_success', 'Taxe ajoutée'));
      setNameField('');
      setRate('');
      queryClient.invalidateQueries({ queryKey: ['organization', 'taxes'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/taxes/${id}`);
    },
    onSuccess: () => {
      toast.success(t('organization.settings.tax_delete_success', 'Taxe supprimée'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'taxes'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rate) {
      toast.error(t('organization.settings.tax_error_required', 'Veuillez renseigner le nom et le taux'));
      return;
    }
    createMutation.mutate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organization.settings.taxes_title', 'Taxes')}</CardTitle>
        <CardDescription>
          {t('organization.settings.taxes_description', 'Gérez les taux de taxe applicables à vos ventes.')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div>{t('common.loading', 'Chargement...')}</div>
        ) : (
          <div className="space-y-2">
            {taxes?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t('organization.settings.no_taxes', 'Aucune taxe configurée.')}
              </p>
            )}
            {taxes?.map((tax) => (
              <div key={tax.id} className="flex items-center justify-between rounded-md border border-input px-3 py-2">
                <span className="text-sm font-medium">
                  {tax.name} — {tax.rate}%{tax.is_default ? ` (${t('common.default', 'défaut')})` : ''}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => deleteMutation.mutate(tax.id)}
                >
                  {t('common.delete', 'Supprimer')}
                </Button>
              </div>
            ))}
          </div>
        )}

        <form className="flex flex-wrap items-end gap-3 pt-2 border-t" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="taxName">{t('organization.settings.tax_name_label', 'Nom')}</Label>
            <Input
              id="taxName"
              placeholder="TVA 20%"
              value={name}
              onChange={(e) => setNameField(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="taxRate">{t('organization.settings.tax_rate_label', 'Taux (%)')}</Label>
            <Input
              id="taxRate"
              type="number"
              step="0.01"
              min="0"
              max="100"
              className="w-28"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={createMutation.isPending}>
            {t('organization.settings.tax_add_button', 'Ajouter')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
