import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormSheet } from '@/components/shared/FormSheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import {
  type Client,
  useClient,
  useClients,
  useDeleteClient,
  useUpdateClient,
} from '@/features/clients/api/clients';

function ClientDetailSheet({ clientId, open, onOpenChange }: { clientId: number; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const { data: client } = useClient(clientId);
  const updateMutation = useUpdateClient();

  const [form, setForm] = useState<null | { name: string; email: string; phone: string; address: string; city: string; notes: string }>(null);

  useEffect(() => {
    if (client && !form) {
      setForm({
        name: client.name,
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
        city: client.city || '',
        notes: client.notes || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client]);

  if (!client || !form) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { id: client.id, ...form },
      {
        onSuccess: () => {
          toast.success(t('clients.update_success', 'Client mis à jour'));
          onOpenChange(false);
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
      onOpenChange={onOpenChange}
      title={t('clients.edit_title', 'Modifier le client')}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>{t('clients.name_label', 'Nom')}</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>{t('clients.email_label', 'Email')}</Label>
          <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>{t('clients.phone_label', 'Téléphone')}</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>{t('clients.address_label', 'Adresse')}</Label>
          <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>{t('clients.city_label', 'Ville')}</Label>
          <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>{t('clients.notes_label', 'Notes')}</Label>
          <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
      </div>
    </FormSheet>
  );
}

function ClientActions({ client, onEdit }: { client: Client; onEdit: () => void }) {
  const { t } = useTranslation();
  const deleteMutation = useDeleteClient();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">{t('common.open_menu', 'Ouvrir le menu')}</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>{t('common.edit', 'Modifier')}</DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            if (confirm(t('clients.confirm_delete', 'Êtes-vous sûr de vouloir supprimer {{name}} ?', { name: client.name }))) {
              deleteMutation.mutate(client.id, {
                onError: (error: any) => {
                  toast.error(error.response?.data?.message || t('common.error', 'Erreur lors de la suppression'));
                },
              });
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

export function ClientList() {
  const { t } = useTranslation();
  const { data: clients, isLoading } = useClients();
  const [editingClientId, setEditingClientId] = useState<number | null>(null);

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('clients.table.name', 'Nom')}</TableHead>
            <TableHead>{t('clients.table.email', 'Email')}</TableHead>
            <TableHead>{t('clients.table.phone', 'Téléphone')}</TableHead>
            <TableHead>{t('clients.table.city', 'Ville')}</TableHead>
            <TableHead className="text-right">{t('clients.table.actions', 'Actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients?.map((client) => (
            <TableRow key={client.id} className="cursor-pointer" onClick={() => setEditingClientId(client.id)}>
              <TableCell className="font-medium">{client.name}</TableCell>
              <TableCell>{client.email || '—'}</TableCell>
              <TableCell>{client.phone || '—'}</TableCell>
              <TableCell>{client.city || '—'}</TableCell>
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                <ClientActions client={client} onEdit={() => setEditingClientId(client.id)} />
              </TableCell>
            </TableRow>
          ))}
          {clients?.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                {t('clients.no_clients', 'Aucun client trouvé.')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {editingClientId && (
        <ClientDetailSheet
          clientId={editingClientId}
          open={!!editingClientId}
          onOpenChange={(open) => !open && setEditingClientId(null)}
        />
      )}
    </div>
  );
}
