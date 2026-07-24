import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FormSheet } from '@/components/shared/FormSheet';
import { PermissionCheckboxList } from '@/features/organization/components/PermissionCheckboxList';
import { toast } from 'sonner';

export function RoleForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '' });
  const [permissions, setPermissions] = useState<string[]>([]);
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/api/organization/roles', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('organization.roles.create_success', 'Rôle créé avec succès'));
      setOpen(false);
      setFormData({ name: '' });
      setPermissions([]);
      queryClient.invalidateQueries({ queryKey: ['organization', 'roles'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error(t('organization.roles.error_name_required', 'Veuillez renseigner le nom du rôle'));
      return;
    }
    addMutation.mutate({ ...formData, permissions });
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={t('organization.roles.create_title', 'Créer un nouveau rôle')}
      trigger={<Button>{t('organization.roles.create_button', 'Créer un rôle')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={addMutation.isPending}
    >
      <div className="space-y-2">
        <Label htmlFor="name">{t('organization.roles.name_label', 'Nom du rôle')}</Label>
        <Input
          id="name"
          placeholder={t('organization.roles.name_placeholder', 'ex: Manager, Vendeur...')}
          value={formData.name}
          onChange={(e) => setFormData({ name: e.target.value })}
        />
      </div>
      <PermissionCheckboxList selected={permissions} onChange={setPermissions} />
    </FormSheet>
  );
}
