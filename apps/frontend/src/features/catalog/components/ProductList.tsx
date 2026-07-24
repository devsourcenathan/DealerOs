import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCategories } from '@/features/catalog/api/categories';
import { useProducts } from '@/features/catalog/api/products';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { ProductEditSheet } from '@/features/catalog/components/ProductEditSheet';

const PAGE_SIZE = 8;
const ALL_CATEGORIES = 'all';

export function ProductList() {
  const { t } = useTranslation();
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const currency = useOrganizationCurrency();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const [page, setPage] = useState(1);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (!products) return [];
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);
      const matchesCategory =
        categoryFilter === ALL_CATEGORIES ||
        String(product.category_id) === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  if (isLoading) {
    return <div>{t('common.loading', 'Chargement...')}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Input
          placeholder={t(
            'catalog.products.search_placeholder',
            'Rechercher un produit, une référence...',
          )}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <Select
          value={categoryFilter}
          onValueChange={(v) => {
            setCategoryFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue
              placeholder={t(
                'catalog.products.category_filter_placeholder',
                'Catégorie',
              )}
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>
              {t('catalog.products.all_categories', 'Toutes catégories')}
            </SelectItem>
            {categories?.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {paginated.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {t('catalog.products.no_products', 'Aucun produit trouvé.')}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {paginated.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              onEdit={() => setEditingProductId(product.id)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            {t('common.previous', 'Précédent')}
          </Button>
          <span className="text-sm text-muted-foreground">
            {t(
              'catalog.products.pagination_label',
              'Page {{page}} sur {{total}}',
              { page: currentPage, total: totalPages },
            )}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            {t('common.next', 'Suivant')}
          </Button>
        </div>
      )}

      {editingProductId && (
        <ProductEditSheet
          productId={editingProductId}
          open={!!editingProductId}
          onOpenChange={(open) => {
            if (!open) {
              setEditingProductId(null);
              queryClient.invalidateQueries({
                queryKey: ['catalog', 'products'],
              });
            }
          }}
        />
      )}
    </div>
  );
}
