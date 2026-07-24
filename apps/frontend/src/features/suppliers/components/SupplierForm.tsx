import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FormSheet } from '@/components/shared/FormSheet';
import { useCreateSupplier } from '@/features/suppliers/api/suppliers';
import { toast } from 'sonner';

export function SupplierForm() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const createMutation = useCreateSupplier();

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('suppliers.error_name_required', 'Veuillez renseigner le nom du fournisseur'));
      return;
    }
    createMutation.mutate(
      { name, email: email || undefined, phone: phone || undefined, address: address || undefined },
      {
        onSuccess: () => {
          toast.success(t('suppliers.create_success', 'Fournisseur créé avec succès'));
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
      title={t('suppliers.create_title', 'Créer un fournisseur')}
      trigger={<Button>{t('suppliers.create_button', 'Nouveau fournisseur')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="supplierName">{t('suppliers.name_label', 'Nom')}</Label>
          <Input id="supplierName" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="supplierEmail">{t('suppliers.email_label', 'Email')}</Label>
          <Input id="supplierEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="supplierPhone">{t('suppliers.phone_label', 'Téléphone')}</Label>
          <Input id="supplierPhone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="supplierAddress">{t('suppliers.address_label', 'Adresse')}</Label>
          <Input id="supplierAddress" value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
      </div>
    </FormSheet>
  );
}
