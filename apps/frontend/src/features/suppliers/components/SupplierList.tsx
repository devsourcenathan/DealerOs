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
  type Supplier,
  useDeleteSupplier,
  useSupplier,
  useSuppliers,
  useUpdateSupplier,
} from '@/features/suppliers/api/suppliers';
import { SupplierContactsCard } from '@/features/suppliers/components/SupplierContactsCard';
import { SupplierProductsCard } from '@/features/suppliers/components/SupplierProductsCard';

function SupplierDetailSheet({ supplierId, open, onOpenChange }: { supplierId: number; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const { data: supplier } = useSupplier(supplierId);
  const updateMutation = useUpdateSupplier();

  const [form, setForm] = useState<null | { name: string; email: string; phone: string; address: string }>(null);

  useEffect(() => {
    if (supplier && !form) {
      setForm({
        name: supplier.name,
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supplier]);

  if (!supplier || !form) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { id: supplier.id, ...form },
      {
        onSuccess: () => {
          toast.success(t('suppliers.update_success', 'Fournisseur mis à jour'));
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
      title={t('suppliers.edit_title', 'Modifier le fournisseur')}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>{t('suppliers.name_label', 'Nom')}</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('suppliers.email_label', 'Email')}</Label>
            <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('suppliers.phone_label', 'Téléphone')}</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('suppliers.address_label', 'Adresse')}</Label>
            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </div>

        <SupplierContactsCard supplier={supplier} />
        <SupplierProductsCard supplier={supplier} />
      </div>
    </FormSheet>
  );
}

function SupplierActions({ supplier, onEdit }: { supplier: Supplier; onEdit: () => void }) {
  const { t } = useTranslation();
  const deleteMutation = useDeleteSupplier();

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
            if (confirm(t('suppliers.confirm_delete', 'Êtes-vous sûr de vouloir supprimer {{name}} ?', { name: supplier.name }))) {
              deleteMutation.mutate(supplier.id, {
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

export function SupplierList() {
  const { t } = useTranslation();
  const { data: suppliers, isLoading } = useSuppliers();
  const [editingSupplierId, setEditingSupplierId] = useState<number | null>(null);

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('suppliers.table.name', 'Nom')}</TableHead>
            <TableHead>{t('suppliers.table.email', 'Email')}</TableHead>
            <TableHead>{t('suppliers.table.phone', 'Téléphone')}</TableHead>
            <TableHead>{t('suppliers.table.status', 'Statut')}</TableHead>
            <TableHead className="text-right">{t('suppliers.table.actions', 'Actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suppliers?.map((supplier) => (
            <TableRow key={supplier.id} className="cursor-pointer" onClick={() => setEditingSupplierId(supplier.id)}>
              <TableCell className="font-medium">{supplier.name}</TableCell>
              <TableCell>{supplier.email || '—'}</TableCell>
              <TableCell>{supplier.phone || '—'}</TableCell>
              <TableCell className="capitalize">{supplier.status}</TableCell>
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                <SupplierActions supplier={supplier} onEdit={() => setEditingSupplierId(supplier.id)} />
              </TableCell>
            </TableRow>
          ))}
          {suppliers?.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                {t('suppliers.no_suppliers', 'Aucun fournisseur trouvé.')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {editingSupplierId && (
        <SupplierDetailSheet
          supplierId={editingSupplierId}
          open={!!editingSupplierId}
          onOpenChange={(open) => !open && setEditingSupplierId(null)}
        />
      )}
    </div>
  );
}
