import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { useCategories } from '@/features/catalog/api/categories';
import { useCreateProduct } from '@/features/catalog/api/products';
import { ProductDynamicAttributesFields } from '@/features/catalog/components/ProductDynamicAttributesFields';
import { toMinorUnits } from '@/lib/money';
import { toast } from 'sonner';

interface OrganizationSettingsResponse {
  currency: { code: string; decimal_places: number } | null;
}

export interface ProductFormInitialValues {
  name?: string;
  description?: string;
  brand?: string;
  categoryId?: string;
  sku?: string;
  purchasePrice?: string;
  recommendedPrice?: string;
  sellingPrice?: string;
  cost?: string;
  attributes?: Record<string, string | number | boolean | null>;
}

interface ProductFormProps {
  /** Controlled open state - used e.g. by the "Dupliquer" action, which mounts this form pre-filled without the default trigger button. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialValues?: ProductFormInitialValues;
  onCreated?: (product: { id: number }) => void;
}

export function ProductForm({ open: controlledOpen, onOpenChange: controlledOnOpenChange, initialValues, onCreated }: ProductFormProps = {}) {
  const { t } = useTranslation();
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;

  const [name, setName] = useState(initialValues?.name ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [brand, setBrand] = useState(initialValues?.brand ?? '');
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? '');
  const [sku, setSku] = useState(initialValues?.sku ?? '');
  const [status, setStatus] = useState('draft');
  const [purchasePrice, setPurchasePrice] = useState(initialValues?.purchasePrice ?? '');
  const [recommendedPrice, setRecommendedPrice] = useState(initialValues?.recommendedPrice ?? '');
  const [sellingPrice, setSellingPrice] = useState(initialValues?.sellingPrice ?? '');
  const [cost, setCost] = useState(initialValues?.cost ?? '');
  const [attributes, setAttributes] = useState<Record<string, string | number | boolean | null>>(
    initialValues?.attributes ?? {},
  );

  const { data: categories } = useCategories();
  const { data: settings } = useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get<OrganizationSettingsResponse>('/api/organization/settings');
      return res.data;
    },
  });
  const decimalPlaces = settings?.currency?.decimal_places ?? 2;

  const selectedCategory = useMemo(
    () => categories?.find((c) => String(c.id) === categoryId),
    [categories, categoryId],
  );

  const createMutation = useCreateProduct();

  const resetForm = () => {
    setName('');
    setDescription('');
    setBrand('');
    setCategoryId('');
    setSku('');
    setStatus('draft');
    setPurchasePrice('');
    setRecommendedPrice('');
    setSellingPrice('');
    setCost('');
    setAttributes({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !categoryId || !sku) {
      toast.error(t('catalog.products.error_required', 'Veuillez renseigner le nom, la catégorie et le SKU'));
      return;
    }

    createMutation.mutate(
      {
        name,
        description: description || undefined,
        brand: brand || undefined,
        category_id: Number(categoryId),
        sku,
        status: status as 'draft' | 'active' | 'archived',
        purchase_price_minor: purchasePrice ? toMinorUnits(Number(purchasePrice), decimalPlaces) : undefined,
        recommended_price_minor: recommendedPrice ? toMinorUnits(Number(recommendedPrice), decimalPlaces) : undefined,
        selling_price_minor: sellingPrice ? toMinorUnits(Number(sellingPrice), decimalPlaces) : undefined,
        cost_minor: cost ? toMinorUnits(Number(cost), decimalPlaces) : undefined,
        attributes,
      },
      {
        onSuccess: (product) => {
          toast.success(t('catalog.products.create_success', 'Produit créé avec succès'));
          setOpen(false);
          resetForm();
          onCreated?.(product);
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
      title={t('catalog.products.create_title', 'Créer un produit')}
      trigger={isControlled ? undefined : <Button>{t('catalog.products.create_button', 'Nouveau produit')}</Button>}
      onSubmit={handleSubmit}
      isSubmitting={createMutation.isPending}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2 col-span-2">
            <Label htmlFor="productName">{t('catalog.products.name_label', 'Nom')}</Label>
            <Input id="productName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label htmlFor="productDescription">{t('catalog.products.description_label', 'Description')}</Label>
            <Textarea id="productDescription" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productBrand">{t('catalog.products.brand_label', 'Marque')}</Label>
            <Input id="productBrand" value={brand} onChange={(e) => setBrand(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productSku">{t('catalog.products.sku_label', 'SKU')}</Label>
            <Input id="productSku" value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productCategory">{t('catalog.products.category_label', 'Catégorie')}</Label>
            <Select value={categoryId} onValueChange={(v) => { setCategoryId(v); setAttributes({}); }}>
              <SelectTrigger id="productCategory">
                <SelectValue placeholder={t('catalog.products.category_placeholder', 'Sélectionner...')} />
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
            <Label htmlFor="productStatus">{t('catalog.products.status_label', 'Statut')}</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="productStatus">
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
            <Label htmlFor="productPurchasePrice">{t('catalog.products.purchase_price_label', "Prix d'achat")}</Label>
            <Input id="productPurchasePrice" type="number" step="0.01" min="0" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productRecommendedPrice">{t('catalog.products.recommended_price_label', 'Prix conseillé')}</Label>
            <Input id="productRecommendedPrice" type="number" step="0.01" min="0" value={recommendedPrice} onChange={(e) => setRecommendedPrice(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productSellingPrice">{t('catalog.products.selling_price_label', 'Prix de vente')}</Label>
            <Input id="productSellingPrice" type="number" step="0.01" min="0" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="productCost">{t('catalog.products.cost_label', 'Coût')}</Label>
            <Input id="productCost" type="number" step="0.01" min="0" value={cost} onChange={(e) => setCost(e.target.value)} />
          </div>
        </div>

        <ProductDynamicAttributesFields category={selectedCategory} values={attributes} onChange={setAttributes} />
      </div>
    </FormSheet>
  );
}
