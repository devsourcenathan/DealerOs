import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { OrganizationSettings } from '@/features/organization/components/OrganizationSettings';

export const Route = createFileRoute('/_authenticated/organization/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{t('organization.settings.page_title', "Paramètres de l'organisation")}</h2>
        <p className="text-muted-foreground">
          {t('organization.settings.page_description', "Gérez les informations de votre entreprise, devises et taxes.")}
        </p>
      </div>
      <OrganizationSettings />
    </div>
  );
}

