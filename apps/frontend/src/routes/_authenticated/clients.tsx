import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ClientList } from '@/features/clients/components/ClientList';
import { ClientForm } from '@/features/clients/components/ClientForm';

export const Route = createFileRoute('/_authenticated/clients')({
  component: ClientsPage,
});

function ClientsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('clients.page_title', 'Clients')}</h2>
          <p className="text-muted-foreground">
            {t('clients.page_description', 'Gérez votre fichier client.')}
          </p>
        </div>
        <ClientForm />
      </div>

      <ClientList />
    </div>
  );
}
