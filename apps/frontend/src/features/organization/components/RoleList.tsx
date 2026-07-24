import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormSheet } from '@/components/shared/FormSheet';
import { PermissionCheckboxList } from '@/features/organization/components/PermissionCheckboxList';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

interface Role {
  id: number;
  name: string;
  permissions?: { id: number; name: string }[];
}

function RoleEditSheet({ role, open, onOpenChange }: { role: Role; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [name, setName] = useState(role.name);
  const [permissions, setPermissions] = useState<string[]>(role.permissions?.map((p) => p.name) || []);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.put(`/api/organization/roles/${role.id}`, { name, permissions });
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('organization.roles.update_success', 'Rôle mis à jour'));
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ['organization', 'roles'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('organization.roles.error_name_required', 'Veuillez renseigner le nom du rôle'));
      return;
    }
    updateMutation.mutate();
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('organization.roles.edit_title', 'Modifier le rôle')}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="edit-name">{t('organization.roles.name_label', 'Nom du rôle')}</Label>
          <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <PermissionCheckboxList selected={permissions} onChange={setPermissions} />
      </div>
    </FormSheet>
  );
}

function RoleActions({ role, onEdit }: { role: Role; onEdit: () => void }) {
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
        <DropdownMenuItem onClick={onEdit}>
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
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { data: roles, isLoading } = useQuery({
    queryKey: ['organization', 'roles'],
    queryFn: async () => {
      const res = await api.get('/api/organization/roles');
      return res.data as Role[];
    },
  });

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {roles?.map((role: Role) => (
        <Card key={role.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle className="capitalize">{role.name}</CardTitle>
              <CardDescription>
                {t('organization.roles.permissions_count', '{{count}} permissions accordées', { count: role.permissions?.length || 0 })}
              </CardDescription>
            </div>
            <RoleActions role={role} onEdit={() => setEditingRole(role)} />
          </CardHeader>
          <CardContent>
            <Button variant="link" className="px-0" onClick={() => setEditingRole(role)}>
              {t('organization.roles.edit_permissions', 'Modifier les permissions')}
            </Button>
          </CardContent>
        </Card>
      ))}
      {roles?.length === 0 && (
        <div className="text-muted-foreground">{t('organization.roles.no_roles', 'Aucun rôle trouvé.')}</div>
      )}
      {editingRole && (
        <RoleEditSheet
          role={editingRole}
          open={!!editingRole}
          onOpenChange={(open) => !open && setEditingRole(null)}
        />
      )}
    </div>
  );
}
