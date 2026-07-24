import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FormSheet } from '@/components/shared/FormSheet';
import { useCreateClient } from '@/features/clients/api/clients';
import { toast } from 'sonner';

export function ClientForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');

  const createMutation = useCreateClient();

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setCity('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('clients.error_name_required', 'Veuillez renseigner le nom du client'));
      return;
    }
    createMutation.mutate(
      { name, email: email || undefined, phone: phone || undefined, city: city || undefined },
      {
        onSuccess: () => {
          toast.success(t('clients.create_success', 'Client créé avec succès'));
          setOpen(false);
          resetForm();
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={setOpen}
      title={t('clients.create_title', 'Créer un client')}
      trigger={<Button>{t('clients.create_button', 'Nouveau client')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="clientName">{t('clients.name_label', 'Nom')}</Label>
          <Input id="clientName" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientEmail">{t('clients.email_label', 'Email')}</Label>
          <Input id="clientEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientPhone">{t('clients.phone_label', 'Téléphone')}</Label>
          <Input id="clientPhone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="clientCity">{t('clients.city_label', 'Ville')}</Label>
          <Input id="clientCity" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
      </div>
    </FormSheet>
  );
}
