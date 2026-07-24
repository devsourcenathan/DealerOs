import { useState } from 'react';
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
import { type Supplier } from '@/features/suppliers/api/suppliers';
import { useAttachSupplierProduct, useDetachSupplierProduct } from '@/features/suppliers/api/supplierProducts';
import { useProducts } from '@/features/catalog/api/products';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { formatMoney, toMinorUnits } from '@/lib/money';
import { toast } from 'sonner';

export function SupplierProductsCard({ supplier }: { supplier: Supplier }) {
  const { t } = useTranslation();
  const { data: products } = useProducts();
  const currency = useOrganizationCurrency();

  const [productId, setProductId] = useState('');
  const [price, setPrice] = useState('');

  const attachMutation = useAttachSupplierProduct();
  const detachMutation = useDetachSupplierProduct();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !price) {
      toast.error(t('suppliers.product_price_error_required', 'Veuillez sélectionner un produit et un prix'));
      return;
    }
    attachMutation.mutate(
      {
        supplierId: supplier.id,
        product_id: Number(productId),
        price_minor: toMinorUnits(Number(price), currency.decimal_places),
      },
      {
        onSuccess: () => {
          setProductId('');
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
        <Label className="text-sm font-semibold">{t('suppliers.products_label', 'Produits proposés par ce fournisseur')}</Label>
        <p className="text-xs text-muted-foreground">
          {t(
            'suppliers.products_description',
            'Associez ce fournisseur aux produits qu\'il propose et indiquez son prix pour chacun.',
          )}
        </p>
      </div>
      <div className="space-y-2">
        {(!supplier.product_suppliers || supplier.product_suppliers.length === 0) && (
          <p className="text-sm text-muted-foreground">{t('suppliers.no_products', 'Aucun produit associé pour le moment.')}</p>
        )}
        {supplier.product_suppliers?.map((ps) => (
          <div key={ps.id} className="flex items-center justify-between rounded-md border border-input px-3 py-1.5 text-sm">
            <span>
              <span className="font-medium">{ps.product?.name}</span>{' '}
              <span className="text-muted-foreground">
                {formatMoney(ps.price_minor, currency.decimal_places, currency.symbol)}
              </span>
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-destructive"
              onClick={() => detachMutation.mutate({ supplierId: supplier.id, productSupplierId: ps.id })}
            >
              {t('suppliers.product_price_remove_button', 'Dissocier')}
            </Button>
          </div>
        ))}
      </div>

      <form className="flex flex-wrap items-end gap-2 border-t pt-3" onSubmit={handleAdd}>
        <div className="space-y-1">
          <Label htmlFor="link-product" className="text-xs text-muted-foreground">
            {t('suppliers.product_placeholder', 'Produit à associer')}
          </Label>
          <Select value={productId} onValueChange={setProductId}>
            <SelectTrigger id="link-product" className="w-48">
              <SelectValue placeholder={t('common.select_placeholder', 'Choisir...')} />
            </SelectTrigger>
            <SelectContent>
              {products?.map((product) => (
                <SelectItem key={product.id} value={String(product.id)}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="link-product-price" className="text-xs text-muted-foreground">
            {t('suppliers.product_price_placeholder', 'Prix pour ce produit')}
          </Label>
          <Input
            id="link-product-price"
            type="number"
            step="0.01"
            min="0"
            className="w-28"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <Button type="submit" size="sm" disabled={attachMutation.isPending}>
          {t('suppliers.product_price_add_button', 'Associer ce produit')}
        </Button>
      </form>
    </div>
  );
}
