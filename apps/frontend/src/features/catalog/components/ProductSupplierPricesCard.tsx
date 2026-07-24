import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProduct } from '@/features/catalog/api/products';
import { useSuppliers } from '@/features/suppliers/api/suppliers';
import { useAttachSupplierProduct, useDetachSupplierProduct } from '@/features/suppliers/api/supplierProducts';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { formatMoney, toMinorUnits } from '@/lib/money';
import { toast } from 'sonner';

export function ProductSupplierPricesCard({ productId }: { productId: number }) {
  const { t } = useTranslation();
  const { data: product } = useProduct(productId);
  const { data: suppliers } = useSuppliers();
  const currency = useOrganizationCurrency();

  const [supplierId, setSupplierId] = useState('');
  const [price, setPrice] = useState('');

  const attachMutation = useAttachSupplierProduct();
  const detachMutation = useDetachSupplierProduct();

  // Comparateur : trier du moins cher au plus cher pour repérer le meilleur choix.
  const sortedTariffs = useMemo(
    () => [...(product?.product_suppliers || [])].sort((a, b) => a.price_minor - b.price_minor),
    [product?.product_suppliers],
  );
  const bestPriceId = sortedTariffs.length > 1 ? sortedTariffs[0].id : null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !price) {
      toast.error(t('catalog.products.supplier_price_error_required', 'Veuillez sélectionner un fournisseur et un prix'));
      return;
    }
    attachMutation.mutate(
      {
        supplierId: Number(supplierId),
        product_id: productId,
        price_minor: toMinorUnits(Number(price), currency.decimal_places),
      },
      {
        onSuccess: () => {
          setSupplierId('');
          setPrice('');
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <div className="space-y-3 rounded-md border border-input p-3">
      <div>
        <Label className="text-sm font-semibold">{t('catalog.products.supplier_prices_label', 'Fournisseurs de ce produit')}</Label>
        <p className="text-xs text-muted-foreground">
          {t(
            'catalog.products.supplier_prices_description',
            'Associez ce produit à un ou plusieurs fournisseurs et indiquez le prix auquel chacun le propose.',
          )}
        </p>
      </div>
      <div className="space-y-2">
        {sortedTariffs.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t('catalog.products.no_supplier_prices', 'Aucun fournisseur associé pour le moment.')}
          </p>
        )}
        {sortedTariffs.map((ps) => (
          <div key={ps.id} className="flex items-center justify-between rounded-md border border-input px-3 py-1.5 text-sm">
            <span className="flex items-center gap-2">
              <span className="font-medium">{ps.supplier?.name}</span>
              <span className="text-muted-foreground">
                {formatMoney(ps.price_minor, currency.decimal_places, currency.symbol)}
              </span>
              {ps.id === bestPriceId && (
                <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100/50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  {t('catalog.products.best_price_badge', 'Meilleur prix')}
                </span>
              )}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-destructive"
              onClick={() => detachMutation.mutate({ supplierId: ps.supplier_id, productSupplierId: ps.id })}
            >
              {t('catalog.products.supplier_price_remove_button', 'Dissocier')}
            </Button>
          </div>
        ))}
      </div>

      <form className="flex flex-wrap items-end gap-2 border-t pt-3" onSubmit={handleAdd}>
        <div className="space-y-1">
          <Label htmlFor="link-supplier" className="text-xs text-muted-foreground">
            {t('catalog.products.supplier_placeholder', 'Fournisseur à associer')}
          </Label>
          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger id="link-supplier" className="w-48">
              <SelectValue placeholder={t('common.select_placeholder', 'Choisir...')} />
            </SelectTrigger>
            <SelectContent>
              {suppliers?.map((supplier) => (
                <SelectItem key={supplier.id} value={String(supplier.id)}>
                  {supplier.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="link-supplier-price" className="text-xs text-muted-foreground">
            {t('catalog.products.supplier_price_placeholder', 'Prix de ce fournisseur')}
          </Label>
          <Input
            id="link-supplier-price"
            type="number"
            step="0.01"
            min="0"
            className="w-28"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <Button type="submit" size="sm" disabled={attachMutation.isPending}>
          {t('catalog.products.supplier_price_add_button', 'Associer ce fournisseur')}
        </Button>
      </form>
    </div>
  );
}
