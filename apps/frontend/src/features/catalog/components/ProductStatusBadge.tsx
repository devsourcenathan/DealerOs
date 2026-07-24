import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/features/catalog/api/products';

const PRODUCT_STATUS_VARIANT: Record<
  Product['status'],
  'neutral' | 'success' | 'warning'
> = {
  draft: 'neutral',
  active: 'success',
  archived: 'warning',
};

export function ProductStatusBadge({ status }: { status: Product['status'] }) {
  const { t } = useTranslation();
  return (
    <Badge variant={PRODUCT_STATUS_VARIANT[status]}>
      {t(`catalog.products.status_${status}`, status)}
    </Badge>
  );
}
