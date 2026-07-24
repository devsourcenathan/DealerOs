import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { CategoryList } from '@/features/catalog/components/CategoryList';
import { CategoryForm } from '@/features/catalog/components/CategoryForm';
import { ProductList } from '@/features/catalog/components/ProductList';
import { ProductForm } from '@/features/catalog/components/ProductForm';
import { ProductImportDialog } from '@/features/catalog/components/ProductImportDialog';
import { DuplicateProductsList } from '@/features/catalog/components/DuplicateProductsList';

export const Route = createFileRoute('/_authenticated/catalog')({
  component: CatalogPage,
});

type Tab = 'products' | 'categories' | 'duplicates';

function CatalogPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('products');
  const [pendingProductId, setPendingProductId] = useState<number | null>(null);

  const viewProductFromDuplicates = (productId: number) => {
    setPendingProductId(productId);
    setTab('products');
  };

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t('catalog.page_title', 'Catalogue')}</h2>
          <p className="text-muted-foreground">
            {t('catalog.page_description', 'Gérez vos catégories et vos produits.')}
          </p>
        </div>
        {tab === 'products' && (
          <div className="flex items-center gap-2">
            <ProductImportDialog />
            <ProductForm />
          </div>
        )}
        {tab === 'categories' && <CategoryForm />}
      </div>

      <div className="inline-flex rounded-md border border-input p-1">
        <button
          type="button"
          className={cn(
            'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
            tab === 'products' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted',
          )}
          onClick={() => setTab('products')}
        >
          {t('catalog.tabs.products', 'Produits')}
        </button>
        <button
          type="button"
          className={cn(
            'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
            tab === 'categories' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted',
          )}
          onClick={() => setTab('categories')}
        >
          {t('catalog.tabs.categories', 'Catégories')}
        </button>
        <button
          type="button"
          className={cn(
            'rounded-sm px-3 py-1.5 text-sm font-medium transition-colors',
            tab === 'duplicates' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted',
          )}
          onClick={() => setTab('duplicates')}
        >
          {t('catalog.tabs.duplicates', 'Doublons')}
        </button>
      </div>

      {tab === 'products' && (
        <ProductList
          initialEditingProductId={pendingProductId}
          onInitialProductHandled={() => setPendingProductId(null)}
        />
      )}
      {tab === 'categories' && <CategoryList />}
      {tab === 'duplicates' && <DuplicateProductsList onViewProduct={viewProductFromDuplicates} />}
    </div>
  );
}
