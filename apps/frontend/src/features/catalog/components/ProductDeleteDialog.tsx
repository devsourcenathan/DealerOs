import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  type Product,
  useDeleteProduct,
} from '@/features/catalog/api/products';

interface ProductDeleteDialogProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after the product has actually been deleted (e.g. to navigate away from its detail page). */
  onDeleted?: () => void;
}

export function ProductDeleteDialog({
  product,
  open,
  onOpenChange,
  onDeleted,
}: ProductDeleteDialogProps) {
  const { t } = useTranslation();
  const deleteMutation = useDeleteProduct();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t(
              'catalog.products.confirm_delete_title',
              'Supprimer ce produit ?',
            )}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(
              'catalog.products.confirm_delete_description',
              '{{name}} sera retiré du catalogue et de toutes les listes actives. Cette action est irréversible.',
              { name: product.name },
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('common.cancel', 'Annuler')}</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={deleteMutation.isPending}
            onClick={() => {
              deleteMutation.mutate(product.id, {
                onSuccess: () => {
                  onOpenChange(false);
                  onDeleted?.();
                },
                onError: (error: any) => {
                  toast.error(
                    error.response?.data?.message ||
                      t('common.error', 'Erreur lors de la suppression'),
                  );
                },
              });
            }}
          >
            {t(
              'catalog.products.confirm_delete_action',
              'Supprimer définitivement',
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
