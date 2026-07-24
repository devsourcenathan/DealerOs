import { Link } from '@tanstack/react-router';
import { Package } from 'lucide-react';
import { ProductStatusBadge } from '@/features/catalog/components/ProductStatusBadge';
import { ProductActions } from '@/features/catalog/components/ProductActions';
import type { Product } from '@/features/catalog/api/products';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  currency: { decimal_places: number; symbol: string };
  onEdit: () => void;
}

export function ProductCard({ product, currency, onEdit }: ProductCardProps) {
  const photo = product.media?.[0]?.url;
  const margin = product.margin_pct;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link
        to="/catalog/$productId"
        params={{ productId: String(product.id) }}
        className="flex flex-1 flex-col"
      >
        <div className="flex h-[130px] w-full items-center justify-center overflow-hidden bg-muted">
          {photo ? (
            <img
              src={photo}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package className="h-8 w-8 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3.5">
          <div className="flex items-start justify-between gap-1.5">
            <span className="font-sans text-[13px] font-semibold leading-tight text-foreground">
              {product.name}
            </span>
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
              {product.sku}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {product.category?.name && (
              <span className="self-start rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                {product.category.name}
              </span>
            )}
            <ProductStatusBadge status={product.status} />
          </div>
          <div className="mt-auto flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-bold text-foreground">
              {formatMoney(
                product.selling_price_minor,
                currency.decimal_places,
                currency.symbol,
              )}
            </span>
            {margin != null && (
              <span
                className={cn(
                  'text-[11px] font-medium',
                  margin >= 0 ? 'text-success' : 'text-danger',
                )}
              >
                {margin >= 0 ? '+' : ''}
                {margin}%
              </span>
            )}
          </div>
        </div>
      </Link>
      <div className="absolute right-2 top-2">
        <ProductActions product={product} onEdit={onEdit} />
      </div>
    </div>
  );
}
