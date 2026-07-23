import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { TeamForm } from '@/features/organization/components/TeamForm';
import { TeamList } from '@/features/organization/components/TeamList';

export const Route = createFileRoute('/_authenticated/organization/team')({
  component: TeamPage,
});

function TeamPage() {
  const { t } = useTranslation();

  const { data: users, isLoading: loadingUsers } = useQuery({
    queryKey: ['organization', 'users'],
    queryFn: async () => {
      const res = await api.get('/api/organization/users');
      return res.data;
    },
  });

  const { data: roles, isLoading: loadingRoles } = useQuery({
    queryKey: ['organization', 'roles'],
    queryFn: async () => {
      const res = await api.get('/api/organization/roles');
      return res.data;
    },
  });

  if (loadingUsers || loadingRoles) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('organization.team.page_title', 'Équipe')}</h2>
          <p className="text-muted-foreground">
            {t('organization.team.page_description', 'Gérez les membres de votre organisation et leurs rôles.')}
          </p>
        </div>
        <TeamForm roles={roles || []} />
      </div>
      <TeamList users={users || []} roles={roles || []} />
    </div>
  );
}

