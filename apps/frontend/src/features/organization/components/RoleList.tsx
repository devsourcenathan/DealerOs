import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

function RoleActions({ role }: { role: any }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/api/organization/roles/${role.id}`);
    },
    onSuccess: () => {
      toast.success(t('organization.roles.delete_success', 'Rôle supprimé'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'roles'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur lors de la suppression'));
    }
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">{t('common.open_menu', 'Ouvrir le menu')}</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => alert('Modification (à implémenter)')}>
          {t('common.rename', 'Renommer')}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => {
            if (confirm(t('organization.roles.confirm_delete', `Êtes-vous sûr de vouloir supprimer le rôle {{name}} ?`, { name: role.name }))) {
              deleteMutation.mutate();
            }
          }}
          className="text-destructive focus:text-destructive"
        >
          {t('common.delete', 'Supprimer')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RoleList() {
  const { t } = useTranslation();
  const { data: roles, isLoading } = useQuery({
    queryKey: ['organization', 'roles'],
    queryFn: async () => {
      const res = await api.get('/api/organization/roles');
      return res.data;
    },
  });

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {roles?.map((role: any) => (
        <Card key={role.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle className="capitalize">{role.name}</CardTitle>
              <CardDescription>
                {t('organization.roles.permissions_count', '{{count}} permissions accordées', { count: role.permissions?.length || 0 })}
              </CardDescription>
            </div>
            <RoleActions role={role} />
          </CardHeader>
          <CardContent>
            <Button variant="link" className="px-0">
              {t('organization.roles.edit_permissions', 'Modifier les permissions')}
            </Button>
          </CardContent>
        </Card>
      ))}
      {roles?.length === 0 && (
        <div className="text-muted-foreground">{t('organization.roles.no_roles', 'Aucun rôle trouvé.')}</div>
      )}
    </div>
  );
}
