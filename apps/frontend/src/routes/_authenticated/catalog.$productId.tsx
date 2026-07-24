import { useState } from 'react';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useCategories } from '@/features/catalog/api/categories';
import { useProduct } from '@/features/catalog/api/products';
import { useProductPriceHistory } from '@/features/catalog/api/priceHistory';
import { ProductStatusBadge } from '@/features/catalog/components/ProductStatusBadge';
import { ProductDeleteDialog } from '@/features/catalog/components/ProductDeleteDialog';
import { ProductEditSheet } from '@/features/catalog/components/ProductEditSheet';
import { ProductForm } from '@/features/catalog/components/ProductForm';
import { ProductPhotoUploader } from '@/features/catalog/components/ProductPhotoUploader';
import { ProductSupplierPricesCard } from '@/features/catalog/components/ProductSupplierPricesCard';
import { PriceHistoryTimeline } from '@/features/catalog/components/PriceHistoryTimeline';
import { SocialPublishButtons } from '@/features/catalog/components/SocialPublishButtons';
import { formatMoney, toMajorUnits } from '@/lib/money';
import {
  useOrganizationCurrency,
  useOrganizationSlug,
} from '@/hooks/useOrganizationCurrency';
import { cn } from '@/lib/utils';
import api from '@/lib/api';

export const Route = createFileRoute('/_authenticated/catalog/$productId')({
  component: ProductDetailPage,
});

type DetailTab = 'informations' | 'stock' | 'historique';

function formatAttributeValue(
  value: string | number | boolean | null | undefined,
  t: (key: string, fallback: string) => string,
) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean')
    return value ? t('common.yes', 'Oui') : t('common.no', 'Non');
  return String(value);
}

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const id = Number(productId);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currency = useOrganizationCurrency();
  const organizationSlug = useOrganizationSlug();

  const { data: product, isLoading } = useProduct(id);
  const { data: categories } = useCategories();
  const { data: priceHistory, isLoading: isPriceHistoryLoading } =
    useProductPriceHistory(id);

  const [tab, setTab] = useState<DetailTab>('informations');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);

  if (isLoading) {
    return <div className="p-4">{t('common.loading', 'Chargement...')}</div>;
  }

  if (!product) {
    return (
      <div className="space-y-4 p-4">
        <p className="text-sm text-muted-foreground">
          {t('catalog.products.not_found', 'Produit introuvable.')}
        </p>
        <Button asChild variant="secondary">
          <Link to="/catalog">
            {t('catalog.products.back_to_catalog', 'Retour au catalogue')}
          </Link>
        </Button>
      </div>
    );
  }

  const category = categories?.find((c) => c.id === product.category_id);
  const photo = product.media?.[0]?.url;
  const tabs: { value: DetailTab; label: string }[] = [
    {
      value: 'informations',
      label: t('catalog.products.tab_informations', 'Informations'),
    },
    {
      value: 'stock',
      label: t('catalog.products.tab_stock_prices', 'Stock & Prix'),
    },
    {
      value: 'historique',
      label: t('catalog.products.tab_history', 'Historique'),
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/catalog">{t('catalog.page_title', 'Catalogue')}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex gap-5">
        <div className="flex h-[220px] w-[220px] flex-none items-center justify-center overflow-hidden rounded-xl bg-muted">
          {photo ? (
            <img
              src={photo}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package className="h-10 w-10 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-serif text-2xl font-bold text-foreground">
                {product.name}
              </h1>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {product.sku}
                </span>
                {category?.name && (
                  <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                    {category.name}
                  </span>
                )}
                <ProductStatusBadge status={product.status} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setDuplicateOpen(true)}
              >
                {t('catalog.products.duplicate_action', 'Dupliquer')}
              </Button>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                {t('common.edit', 'Modifier')}
              </Button>
              <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
                {t('common.delete', 'Supprimer')}
              </Button>
            </div>
          </div>

          <div className="flex gap-8 pt-1.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">
                {t('catalog.products.selling_price_label', 'Prix de vente')}
              </span>
              <span className="text-xl font-bold text-foreground">
                {formatMoney(
                  product.selling_price_minor,
                  currency.decimal_places,
                  currency.symbol,
                )}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">
                {t('catalog.products.purchase_price_label', "Prix d'achat")}
              </span>
              <span className="text-xl font-bold text-muted-foreground">
                {formatMoney(
                  product.purchase_price_minor,
                  currency.decimal_places,
                  currency.symbol,
                )}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">
                {t('catalog.products.margin_label', 'Marge')}
              </span>
              <span
                className={cn(
                  'text-xl font-bold',
                  (product.margin_pct ?? 0) >= 0
                    ? 'text-success'
                    : 'text-danger',
                )}
              >
                {product.margin_pct != null
                  ? `${product.margin_pct >= 0 ? '+' : ''}${product.margin_pct}%`
                  : '—'}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] text-muted-foreground">
                {t('catalog.products.created_at_label', 'Créé le')}
              </span>
              <span className="text-xl font-bold text-foreground">
                {new Date(product.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="inline-flex rounded-md border border-input p-1">
        {tabs.map((tabItem) => (
          <button
            key={tabItem.value}
            type="button"
            className={cn(
              'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
              tab === tabItem.value
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted',
            )}
            onClick={() => setTab(tabItem.value)}
          >
            {tabItem.label}
          </button>
        ))}
      </div>

      {tab === 'informations' && (
        <div className="flex gap-4">
          <div className="flex flex-1 flex-col gap-4 rounded-md border border-border bg-card p-5 shadow-sm">
            <span className="font-serif text-base font-bold text-foreground">
              {t('catalog.products.description_label', 'Description')}
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description ||
                t(
                  'catalog.products.no_description',
                  'Aucune description renseignée.',
                )}
            </p>
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
              <span className="text-xs text-muted-foreground">
                {t('catalog.products.brand_label', 'Marque')}{' '}
                <b className="text-foreground">{product.brand || '—'}</b>
              </span>
              {category?.category_attributes.map((attr) => (
                <span key={attr.id} className="text-xs text-muted-foreground">
                  {attr.label}
                  {attr.unit ? ` (${attr.unit})` : ''}{' '}
                  <b className="text-foreground">
                    {formatAttributeValue(product.attributes?.[attr.key], t)}
                  </b>
                </span>
              ))}
            </div>

            {organizationSlug &&
              product.slug &&
              product.status === 'active' && (
                <div className="flex gap-4 border-t border-border pt-3 text-sm">
                  <a
                    className="text-primary hover:underline"
                    href={`${api.defaults.baseURL}/shop/${organizationSlug}/p/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t(
                      'catalog.products.view_public_page',
                      'Voir la fiche publique',
                    )}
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
              )}

            <SocialPublishButtons productId={product.id} />
          </div>
          <div className="flex w-[320px] flex-none flex-col gap-4 rounded-md border border-border bg-card p-5 shadow-sm">
            <span className="font-serif text-base font-bold text-foreground">
              {t('catalog.products.photo_label', 'Photo produit')}
            </span>
            <ProductPhotoUploader product={product} />
          </div>
        </div>
      )}

      {tab === 'stock' && (
        <div className="flex gap-4">
          <div className="flex-1 rounded-md border border-border bg-card p-5 shadow-sm">
            <span className="font-serif text-base font-bold text-foreground">
              {t('catalog.products.tab_stock_prices', 'Stock & Prix')}
            </span>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {t('catalog.products.purchase_price_label', "Prix d'achat")}
                </span>
                <span className="font-semibold text-foreground">
                  {formatMoney(
                    product.purchase_price_minor,
                    currency.decimal_places,
                    currency.symbol,
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {t(
                    'catalog.products.recommended_price_label',
                    'Prix conseillé',
                  )}
                </span>
                <span className="font-semibold text-foreground">
                  {product.recommended_price_minor != null
                    ? formatMoney(
                        product.recommended_price_minor,
                        currency.decimal_places,
                        currency.symbol,
                      )
                    : '—'}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {t('catalog.products.selling_price_label', 'Prix de vente')}
                </span>
                <span className="font-semibold text-foreground">
                  {formatMoney(
                    product.selling_price_minor,
                    currency.decimal_places,
                    currency.symbol,
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {t('catalog.products.cost_label', 'Coût')}
                </span>
                <span className="font-semibold text-foreground">
                  {formatMoney(
                    product.cost_minor,
                    currency.decimal_places,
                    currency.symbol,
                  )}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {t('catalog.products.profit_label', 'Bénéfice')}
                </span>
                <span className="font-semibold text-foreground">
                  {formatMoney(
                    product.profit_minor,
                    currency.decimal_places,
                    currency.symbol,
                  )}
                </span>
              </div>
            </div>
          </div>
          <div className="w-[320px] flex-none">
            <ProductSupplierPricesCard productId={product.id} />
          </div>
        </div>
      )}

      {tab === 'historique' && (
        <div className="rounded-md border border-border bg-card p-5 shadow-sm">
          <PriceHistoryTimeline
            entries={priceHistory}
            isLoading={isPriceHistoryLoading}
          />
        </div>
      )}

      <ProductEditSheet
        productId={product.id}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      <ProductDeleteDialog
        product={product}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => navigate({ to: '/catalog' })}
      />

      {duplicateOpen && (
        <ProductForm
          open={duplicateOpen}
          onOpenChange={setDuplicateOpen}
          initialValues={{
            name: t('catalog.products.duplicate_name', '{{name}} (copie)', {
              name: product.name,
            }),
            description: product.description || '',
            brand: product.brand || '',
            categoryId: String(product.category_id),
            sku: '',
            purchasePrice: String(
              toMajorUnits(
                product.purchase_price_minor,
                currency.decimal_places,
              ),
            ),
            recommendedPrice:
              product.recommended_price_minor != null
                ? String(
                    toMajorUnits(
                      product.recommended_price_minor,
                      currency.decimal_places,
                    ),
                  )
                : '',
            sellingPrice: String(
              toMajorUnits(
                product.selling_price_minor,
                currency.decimal_places,
              ),
            ),
            cost: String(
              toMajorUnits(product.cost_minor, currency.decimal_places),
            ),
            attributes: product.attributes || {},
          }}
          onCreated={(created) =>
            navigate({
              to: '/catalog/$productId',
              params: { productId: String(created.id) },
            })
          }
        />
      )}
    </div>
  );
}
