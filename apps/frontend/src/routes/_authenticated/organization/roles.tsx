import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { RoleList } from '@/features/organization/components/RoleList';
import { RoleForm } from '@/features/organization/components/RoleForm';

export const Route = createFileRoute('/_authenticated/organization/roles')({
  component: RolesPage,
});

function RolesPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('organization.roles.page_title', 'Rôles et Permissions')}</h2>
          <p className="text-muted-foreground">
            {t('organization.roles.page_description', "Gérez les rôles de votre équipe et définissez ce qu'ils peuvent faire.")}
          </p>
        </div>
        <RoleForm />
      </div>
      <RoleList />
    </div>
  );
}

