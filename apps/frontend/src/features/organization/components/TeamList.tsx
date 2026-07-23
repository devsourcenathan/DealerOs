import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

function UserActions({ user, roles }: { user: any, roles: any[] }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/api/organization/users/${user.id}`);
    },
    onSuccess: () => {
      toast.success(t('organization.team.delete_success', 'Membre supprimé'));
      queryClient.invalidateQueries({ queryKey: ['organization', 'users'] });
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
          {t('organization.team.edit_role', 'Modifier le rôle')}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => {
            if (confirm(t('organization.team.confirm_delete', `Êtes-vous sûr de vouloir supprimer {{name}} ?`, { name: user.name }))) {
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

export function TeamList({ users, roles }: { users: any[], roles: any[] }) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent className="p-0">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b bg-muted/30">
              <tr className="border-b transition-colors hover:bg-muted/50">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">{t('organization.team.table.name', 'Nom')}</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">{t('organization.team.table.email', 'Email')}</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">{t('organization.team.table.roles', 'Rôles')}</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">{t('organization.team.table.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {users?.map((user: any) => (
                <tr key={user.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-4 align-middle font-medium">{user.name}</td>
                  <td className="p-4 align-middle">{user.email}</td>
                  <td className="p-4 align-middle">
                    {user.roles?.map((r: any) => (
                      <span key={r.id} className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize bg-primary/10 text-primary">
                        {r.name}
                      </span>
                    ))}
                  </td>
                  <td className="p-4 align-middle text-right">
                    <UserActions user={user} roles={roles || []} />
                  </td>
                </tr>
              ))}
              {(!users || users.length === 0) && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-muted-foreground">{t('organization.team.no_users', 'Aucun membre trouvé.')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
