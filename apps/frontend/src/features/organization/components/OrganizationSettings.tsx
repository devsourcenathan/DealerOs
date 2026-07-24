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
  slug: string | null;
  currency_id: number | null;
  currency: Currency | null;
  taxes: Tax[];
  logo_url: string | null;
  primary_color: string | null;
  shop_domain: string;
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
  const [primaryColor, setPrimaryColor] = useState('#5b6f52');

  useEffect(() => {
    if (organization) {
      setName(organization.name);
      setCurrencyId(organization.currency_id ? String(organization.currency_id) : '');
      setPrimaryColor(organization.primary_color || '#5b6f52');
    }
  }, [organization]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await api.put('/api/organization/settings', {
        name,
        currency_id: currencyId || null,
        primary_color: primaryColor,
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
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle>{t('organization.settings.profile_title', "Profil de l'entreprise")}</CardTitle>
            <CardDescription>
              {t('organization.settings.profile_description', "Les informations de base de votre entreprise.")}
            </CardDescription>
          </div>
          {organization?.slug && (
            <Button variant="outline" size="sm" asChild>
              <a href={`${api.defaults.baseURL}/shop/${organization.slug}`} target="_blank" rel="noopener noreferrer">
                {t('organization.settings.view_shop_button', 'Voir ma boutique')}
              </a>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="orgName">{t('organization.settings.name_label', "Nom de l'entreprise")}</Label>
              <Input id="orgName" value={name} onChange={(e) => setName(e.target.value)} />
              {organization?.slug && (
                <div className="text-xs text-muted-foreground space-y-0.5">
                  <p>{t('organization.settings.shop_url_label', 'URL de la boutique')}: {api.defaults.baseURL}/shop/{organization.slug}</p>
                  {organization.shop_domain && (
                    <p>{t('organization.settings.shop_subdomain_label', 'Sous-domaine')}: {organization.slug}.{organization.shop_domain}</p>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgLogo">{t('organization.settings.logo_label', 'Logo')}</Label>
              <div className="flex items-center gap-3">
                {organization?.logo_url && (
                  <img src={organization.logo_url} alt="" className="h-12 w-12 rounded object-contain border border-input" />
                )}
                <Input id="orgLogo" type="file" accept="image/*" onChange={handleLogoChange} disabled={isUploading} />
              </div>
              {isUploading && (
                <p className="text-sm text-muted-foreground">{t('common.uploading', 'Envoi en cours...')}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgColor">{t('organization.settings.primary_color_label', 'Couleur principale')}</Label>
              <div className="flex items-center gap-3">
                <input
                  id="orgColor"
                  type="color"
                  className="h-9 w-14 rounded border border-input cursor-pointer"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                />
                <span className="text-sm text-muted-foreground font-mono">{primaryColor}</span>
              </div>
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

      <ApiKeysCard />

      <SubscriptionCard />

      <ExtensionsCard />
    </div>
  );
}

interface ExtensionItem {
  id: number;
  key: string;
  name: string;
  description: string | null;
  category: string | null;
  enabled: boolean;
}

function ExtensionsCard() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: extensions, isLoading } = useQuery({
    queryKey: ['organization', 'extensions'],
    queryFn: async () => {
      const res = await api.get<ExtensionItem[]>('/api/organization/extensions');
      return res.data;
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: number; enabled: boolean }) => {
      const res = await api.put(`/api/organization/extensions/${id}`, { enabled });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', 'extensions'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organization.settings.extensions_title', 'Extensions')}</CardTitle>
        <CardDescription>
          {t('organization.settings.extensions_description', 'Activez les fonctionnalités additionnelles pour votre organisation.')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div>{t('common.loading', 'Chargement...')}</div>
        ) : (
          extensions?.map((extension) => (
            <div key={extension.id} className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">{extension.name}</p>
                {extension.description && (
                  <p className="text-xs text-muted-foreground">{extension.description}</p>
                )}
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  checked={extension.enabled}
                  onChange={(e) => toggleMutation.mutate({ id: extension.id, enabled: e.target.checked })}
                  disabled={toggleMutation.isPending}
                />
              </label>
            </div>
          ))
        )}
        {extensions?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t('organization.settings.no_extensions', 'Aucune extension disponible pour le moment.')}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface SubscriptionResponse {
  subscription: {
    id: number;
    status: 'trialing' | 'active' | 'past_due' | 'cancelled';
    starts_at: string;
    ends_at: string | null;
    plan: {
      id: number;
      name: string;
      price_minor: number;
      currency_code: string;
      billing_period: 'monthly' | 'yearly';
      max_products: number | null;
      max_users: number | null;
    };
  } | null;
}

const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  trialing: 'Essai',
  active: 'Actif',
  past_due: 'Impayé',
  cancelled: 'Annulé',
};

function SubscriptionCard() {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['organization', 'subscription'],
    queryFn: async () => {
      const res = await api.get<SubscriptionResponse>('/api/organization/subscription');
      return res.data;
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organization.settings.subscription_title', 'Mon abonnement')}</CardTitle>
        <CardDescription>
          {t('organization.settings.subscription_description', "Le plan actuellement associé à votre organisation.")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div>{t('common.loading', 'Chargement...')}</div>
        ) : data?.subscription ? (
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><span className="font-medium">{data.subscription.plan.name}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Statut</span><span className="font-medium">{SUBSCRIPTION_STATUS_LABELS[data.subscription.status]}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Produits max</span><span className="font-medium">{data.subscription.plan.max_products ?? 'Illimité'}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Utilisateurs max</span><span className="font-medium">{data.subscription.plan.max_users ?? 'Illimité'}</span></div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t('organization.settings.no_subscription', "Aucun abonnement actif — contactez l'équipe DealerOS.")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface ApiKey {
  id: number;
  name: string | null;
  key_prefix: string;
  last_used_at: string | null;
  created_at: string;
}

function ApiKeysCard() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: apiKeys, isLoading } = useQuery({
    queryKey: ['organization', 'api-keys'],
    queryFn: async () => {
      const res = await api.get<ApiKey[]>('/api/organization/api-keys');
      return res.data;
    },
  });

  const [name, setName] = useState('');
  const [justCreatedKey, setJustCreatedKey] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<{ key: string }>('/api/organization/api-keys', { name: name || undefined });
      return res.data;
    },
    onSuccess: (data) => {
      setJustCreatedKey(data.key);
      setName('');
      queryClient.invalidateQueries({ queryKey: ['organization', 'api-keys'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/api-keys/${id}`);
    },
    onSuccess: () => {
      toast.success(t('organization.settings.api_key_delete_success', 'Clé révoquée'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'api-keys'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('organization.settings.api_keys_title', 'API publique')}</CardTitle>
        <CardDescription>
          {t(
            'organization.settings.api_keys_description',
            'Générez une clé pour permettre à une application externe de lire votre catalogue en lecture seule.',
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {justCreatedKey && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
            <p className="font-medium text-amber-800">
              {t('organization.settings.api_key_reveal_warning', 'Copiez cette clé maintenant — elle ne sera plus jamais affichée.')}
            </p>
            <code className="mt-1 block break-all rounded bg-white p-2 text-xs">{justCreatedKey}</code>
            <Button type="button" variant="ghost" size="sm" className="mt-1" onClick={() => setJustCreatedKey(null)}>
              {t('common.close', 'Fermer')}
            </Button>
          </div>
        )}

        {isLoading ? (
          <div>{t('common.loading', 'Chargement...')}</div>
        ) : (
          <div className="space-y-2">
            {apiKeys?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t('organization.settings.no_api_keys', 'Aucune clé API générée.')}
              </p>
            )}
            {apiKeys?.map((key) => (
              <div key={key.id} className="flex items-center justify-between rounded-md border border-input px-3 py-2">
                <span className="text-sm">
                  <span className="font-medium">{key.name || t('organization.settings.api_key_unnamed', 'Sans nom')}</span>{' '}
                  <span className="font-mono text-muted-foreground">{key.key_prefix}…</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => deleteMutation.mutate(key.id)}
                >
                  {t('organization.settings.api_key_revoke_button', 'Révoquer')}
                </Button>
              </div>
            ))}
          </div>
        )}

        <form className="flex flex-wrap items-end gap-3 pt-2 border-t" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="apiKeyName">{t('organization.settings.api_key_name_label', 'Nom (optionnel)')}</Label>
            <Input
              id="apiKeyName"
              placeholder="ex: Zapier, site vitrine..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={createMutation.isPending}>
            {t('organization.settings.api_key_generate_button', 'Générer une clé')}
          </Button>
        </form>
      </CardContent>
    </Card>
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
