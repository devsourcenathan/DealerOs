import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormSheet } from '@/components/shared/FormSheet';
import { toast } from 'sonner';

export function TeamForm({ roles }: { roles: any[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', role: '' });
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/api/organization/users', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('organization.team.create_success', 'Membre ajouté avec succès'));
      setOpen(false);
      setFormData({ name: '', email: '', role: '' });
      queryClient.invalidateQueries({ queryKey: ['organization', 'users'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.error', "Erreur lors de l'ajout"));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.role) {
      toast.error(t('organization.team.error_required', 'Veuillez remplir tous les champs'));
      return;
    }
    addMutation.mutate(formData);
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={t('organization.team.create_title', 'Ajouter un nouveau membre')}
      trigger={<Button>{t('organization.team.create_button', 'Ajouter un membre')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={addMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">{t('organization.team.name_label', 'Nom')}</Label>
          <Input
            id="name"
            placeholder={t('organization.team.name_placeholder', 'Nom complet')}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t('organization.team.email_label', 'Email')}</Label>
          <Input
            id="email"
            type="email"
            placeholder={t('organization.team.email_placeholder', 'adresse@email.com')}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">{t('organization.team.role_label', 'Rôle')}</Label>
          <Select 
            value={formData.role} 
            onValueChange={(value) => setFormData({ ...formData, role: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder={t('organization.team.role_placeholder', 'Sélectionnez un rôle')} />
            </SelectTrigger>
            <SelectContent>
              {roles?.map((role) => (
                <SelectItem key={role.id} value={role.name}>
                  <span className="capitalize">{role.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </FormSheet>
  );
}
