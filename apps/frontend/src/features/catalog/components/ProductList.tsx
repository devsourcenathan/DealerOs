import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FormSheet } from '@/components/shared/FormSheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useCategories } from '@/features/catalog/api/categories';
import {
  type Product,
  useDeleteProduct,
  useProduct,
  useProducts,
  useUpdateProduct,
} from '@/features/catalog/api/products';
import { ProductDynamicAttributesFields } from '@/features/catalog/components/ProductDynamicAttributesFields';
import { ProductPhotoUploader } from '@/features/catalog/components/ProductPhotoUploader';
import { ProductSupplierPricesCard } from '@/features/catalog/components/ProductSupplierPricesCard';
import { PriceHistoryTimeline } from '@/features/catalog/components/PriceHistoryTimeline';
import { useProductPriceHistory } from '@/features/catalog/api/priceHistory';
import { AIContentGenerator } from '@/features/catalog/components/AIContentGenerator';
import { SocialPublishButtons } from '@/features/catalog/components/SocialPublishButtons';
import { formatMoney, toMajorUnits, toMinorUnits } from '@/lib/money';
import { useOrganizationCurrency, useOrganizationSlug } from '@/hooks/useOrganizationCurrency';
import api from '@/lib/api';

function ProductEditSheet({ productId, open, onOpenChange }: { productId: number; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation();
  const { data: product } = useProduct(productId);
  const { data: categories } = useCategories();
  const currency = useOrganizationCurrency();
  const organizationSlug = useOrganizationSlug();
  const updateMutation = useUpdateProduct();
  const { data: priceHistory, isLoading: isPriceHistoryLoading } = useProductPriceHistory(productId);

  const [form, setForm] = useState<null | {
    name: string;
    description: string;
    brand: string;
    categoryId: string;
    sku: string;
    status: string;
    purchasePrice: string;
    recommendedPrice: string;
    sellingPrice: string;
    cost: string;
    attributes: Record<string, string | number | boolean | null>;
    reason: string;
  }>(null);

  useEffect(() => {
    if (product && !form) {
      setForm({
        name: product.name,
        description: product.description || '',
        brand: product.brand || '',
        categoryId: String(product.category_id),
        sku: product.sku,
        status: product.status,
        purchasePrice: String(toMajorUnits(product.purchase_price_minor, currency.decimal_places)),
        recommendedPrice: product.recommended_price_minor != null ? String(toMajorUnits(product.recommended_price_minor, currency.decimal_places)) : '',
        sellingPrice: String(toMajorUnits(product.selling_price_minor, currency.decimal_places)),
        cost: String(toMajorUnits(product.cost_minor, currency.decimal_places)),
        attributes: product.attributes || {},
        reason: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  if (!product || !form) {
    return null;
  }

  const selectedCategory = categories?.find((c) => String(c.id) === form.categoryId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      {
        id: product.id,
        name: form.name,
        description: form.description || undefined,
        brand: form.brand || undefined,
        category_id: Number(form.categoryId),
        sku: form.sku,
        status: form.status as 'draft' | 'active' | 'archived',
        purchase_price_minor: toMinorUnits(Number(form.purchasePrice || 0), currency.decimal_places),
        recommended_price_minor: form.recommendedPrice ? toMinorUnits(Number(form.recommendedPrice), currency.decimal_places) : undefined,
        selling_price_minor: toMinorUnits(Number(form.sellingPrice || 0), currency.decimal_places),
        cost_minor: toMinorUnits(Number(form.cost || 0), currency.decimal_places),
        attributes: form.attributes,
        reason: form.reason || undefined,
      },
      {
        onSuccess: () => {
          toast.success(t('catalog.products.update_success', 'Produit mis à jour'));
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
      title={t('catalog.products.edit_title', 'Modifier le produit')}
      onSubmit={handleSubmit}
      isSubmitting={updateMutation.isPending}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 col-span-2">
            <Label>{t('catalog.products.name_label', 'Nom')}</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label>{t('catalog.products.description_label', 'Description')}</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.brand_label', 'Marque')}</Label>
            <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.sku_label', 'SKU')}</Label>
            <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.category_label', 'Catégorie')}</Label>
            <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories?.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.status_label', 'Statut')}</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">{t('catalog.products.status_draft', 'Brouillon')}</SelectItem>
                <SelectItem value="active">{t('catalog.products.status_active', 'Actif')}</SelectItem>
                <SelectItem value="archived">{t('catalog.products.status_archived', 'Archivé')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.purchase_price_label', "Prix d'achat")}</Label>
            <Input type="number" step="0.01" min="0" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.recommended_price_label', 'Prix conseillé')}</Label>
            <Input type="number" step="0.01" min="0" value={form.recommendedPrice} onChange={(e) => setForm({ ...form, recommendedPrice: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.selling_price_label', 'Prix de vente')}</Label>
            <Input type="number" step="0.01" min="0" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>{t('catalog.products.cost_label', 'Coût')}</Label>
            <Input type="number" step="0.01" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>{t('catalog.products.reason_label', 'Motif du changement de prix (optionnel)')}</Label>
          <Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </div>

        <PriceHistoryTimeline entries={priceHistory} isLoading={isPriceHistoryLoading} />

        <ProductDynamicAttributesFields
          category={selectedCategory}
          values={form.attributes}
          onChange={(attributes) => setForm({ ...form, attributes })}
        />

        <ProductPhotoUploader product={product} />

        {organizationSlug && product.slug && product.status === 'active' && (
          <div className="space-y-2">
            <Label className="text-sm font-semibold">{t('catalog.products.public_page_label', 'Boutique publique')}</Label>
            <div className="flex gap-4 text-sm">
              <a
                className="text-primary hover:underline"
                href={`${api.defaults.baseURL}/shop/${organizationSlug}/p/${product.slug}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('catalog.products.view_public_page', 'Voir la fiche publique')}
              </a>
              <a
                className="text-primary hover:underline"
                href={`${api.defaults.baseURL}/shop/${organizationSlug}/p/${product.slug}/qr`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('catalog.products.view_qr_code', 'Voir le QR code')}
              </a>
            </div>
          </div>
        )}

        <AIContentGenerator
          productId={product.id}
          onApplyTitle={(title) => setForm({ ...form, name: title })}
          onApplyDescription={(description) => setForm({ ...form, description })}
        />

        <SocialPublishButtons productId={product.id} />

        <ProductSupplierPricesCard productId={product.id} />
      </div>
    </FormSheet>
  );
}

const PRODUCT_STATUS_VARIANT: Record<Product['status'], 'neutral' | 'success' | 'warning'> = {
  draft: 'neutral',
  active: 'success',
  archived: 'warning',
};

function ProductStatusBadge({ status }: { status: Product['status'] }) {
  const { t } = useTranslation();
  return (
    <Badge variant={PRODUCT_STATUS_VARIANT[status]}>
      {t(`catalog.products.status_${status}`, status)}
    </Badge>
  );
}

function ProductActions({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const { t } = useTranslation();
  const deleteMutation = useDeleteProduct();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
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
            onSelect={(e) => {
              e.preventDefault();
              setConfirmOpen(true);
            }}
            className="text-destructive focus:text-destructive"
          >
            {t('common.delete', 'Supprimer')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('catalog.products.confirm_delete_title', 'Supprimer ce produit ?')}</AlertDialogTitle>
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
                  onError: (error: any) => {
                    toast.error(error.response?.data?.message || t('common.error', 'Erreur lors de la suppression'));
                  },
                });
              }}
            >
              {t('catalog.products.confirm_delete_action', 'Supprimer définitivement')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface ProductListProps {
  /** Set when navigating in from another tab (e.g. the duplicates list) to open a specific product's edit sheet. */
  initialEditingProductId?: number | null;
  /** Called once the initial id above has been applied, so the parent can clear it and avoid reopening on remount. */
  onInitialProductHandled?: () => void;
}

export function ProductList({ initialEditingProductId, onInitialProductHandled }: ProductListProps = {}) {
  const { t } = useTranslation();
  const { data: products, isLoading } = useProducts();
  const currency = useOrganizationCurrency();
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (initialEditingProductId) {
      setEditingProductId(initialEditingProductId);
      onInitialProductHandled?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEditingProductId]);

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('catalog.products.table.name', 'Nom')}</TableHead>
            <TableHead>{t('catalog.products.table.sku', 'SKU')}</TableHead>
            <TableHead>{t('catalog.products.table.category', 'Catégorie')}</TableHead>
            <TableHead>{t('catalog.products.table.status', 'Statut')}</TableHead>
            <TableHead>{t('catalog.products.table.selling_price', 'Prix de vente')}</TableHead>
            <TableHead>{t('catalog.products.table.margin', 'Marge')}</TableHead>
            <TableHead className="text-right">{t('catalog.products.table.actions', 'Actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products?.map((product) => (
            <TableRow key={product.id} className="cursor-pointer" onClick={() => setEditingProductId(product.id)}>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell>{product.sku}</TableCell>
              <TableCell>{product.category?.name}</TableCell>
              <TableCell><ProductStatusBadge status={product.status} /></TableCell>
              <TableCell>{formatMoney(product.selling_price_minor, currency.decimal_places, currency.symbol)}</TableCell>
              <TableCell>{product.margin_pct != null ? `${product.margin_pct}%` : '—'}</TableCell>
              <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                <ProductActions product={product} onEdit={() => setEditingProductId(product.id)} />
              </TableCell>
            </TableRow>
          ))}
          {products?.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                {t('catalog.products.no_products', 'Aucun produit trouvé.')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {editingProductId && (
        <ProductEditSheet
          productId={editingProductId}
          open={!!editingProductId}
          onOpenChange={(open) => {
            if (!open) {
              setEditingProductId(null);
              queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] });
            }
          }}
        />
      )}
    </div>
  );
}
