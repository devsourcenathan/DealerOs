import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function OrganizationSettings() {
  const { t } = useTranslation();
  const { data: organization, isLoading } = useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get('/api/organization/settings');
      return res.data;
    },
  });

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
          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">{t('organization.settings.name_label', "Nom de l'entreprise")}</Label>
              <Input id="orgName" defaultValue={organization?.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgEmail">{t('organization.settings.email_label', "Email de contact")}</Label>
              <Input id="orgEmail" type="email" placeholder="contact@entreprise.com" />
            </div>
            <Button type="button">{t('common.save', "Enregistrer")}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('organization.settings.localization_title', "Localisation & Devises")}</CardTitle>
          <CardDescription>
            {t('organization.settings.localization_description', "Paramètres régionaux pour votre boutique.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">
            {t('common.coming_soon', "Bientôt disponible")}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
