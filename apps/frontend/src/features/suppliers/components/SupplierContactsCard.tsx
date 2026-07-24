import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { type Supplier, useCreateSupplierContact, useDeleteSupplierContact } from '@/features/suppliers/api/suppliers';
import { toast } from 'sonner';

export function SupplierContactsCard({ supplier }: { supplier: Supplier }) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const createMutation = useCreateSupplierContact();
  const deleteMutation = useDeleteSupplierContact();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error(t('suppliers.contact_error_required', 'Veuillez renseigner le nom du contact'));
      return;
    }
    createMutation.mutate(
      { supplierId: supplier.id, name, email: email || undefined, phone: phone || undefined },
      {
        onSuccess: () => {
          setName('');
          setEmail('');
          setPhone('');
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <div className="space-y-3">
      <Label>{t('suppliers.contacts_label', 'Contacts')}</Label>
      <div className="space-y-2">
        {supplier.contacts.length === 0 && (
          <p className="text-sm text-muted-foreground">{t('suppliers.no_contacts', 'Aucun contact renseigné.')}</p>
        )}
        {supplier.contacts.map((contact) => (
          <div key={contact.id} className="flex items-center justify-between rounded-md border border-input px-3 py-1.5 text-sm">
            <span>
              <span className="font-medium">{contact.name}</span>{' '}
              <span className="text-muted-foreground">
                {[contact.email, contact.phone].filter(Boolean).join(' · ')}
              </span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-destructive"
              onClick={() => deleteMutation.mutate({ supplierId: supplier.id, contactId: contact.id })}
            >
              {t('common.delete', 'Supprimer')}
            </Button>
          </div>
        ))}
      </div>

      <form className="flex flex-wrap items-end gap-2 border-t pt-3" onSubmit={handleAdd}>
        <Input placeholder={t('suppliers.contact_name_placeholder', 'Nom')} className="w-32" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder={t('suppliers.contact_email_placeholder', 'Email')} className="w-40" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder={t('suppliers.contact_phone_placeholder', 'Téléphone')} className="w-32" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Button type="submit" size="sm" disabled={createMutation.isPending}>
          {t('suppliers.contact_add_button', 'Ajouter')}
        </Button>
      </form>
    </div>
  );
}
