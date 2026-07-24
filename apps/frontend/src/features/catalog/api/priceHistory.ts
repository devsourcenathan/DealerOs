import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface PriceChange {
  old: number | null;
  new: number;
}

export interface PriceHistoryEntry {
  id: number;
  event: string;
  causer: { id: number; name: string } | null;
  reason: string | null;
  changes: Record<string, PriceChange>;
  created_at: string;
}

export function useProductPriceHistory(productId: number | undefined) {
  return useQuery({
    queryKey: ['catalog', 'products', productId, 'price-history'],
    queryFn: async () => {
      const res = await api.get<PriceHistoryEntry[]>(`/api/organization/products/${productId}/price-history`);
      return res.data;
    },
    enabled: !!productId,
  });
}

export function useSupplierProductPriceHistory(supplierId: number | undefined, productSupplierId: number | undefined) {
  return useQuery({
    queryKey: ['suppliers', supplierId, 'products', productSupplierId, 'price-history'],
    queryFn: async () => {
      const res = await api.get<PriceHistoryEntry[]>(
        `/api/organization/suppliers/${supplierId}/products/${productSupplierId}/price-history`,
      );
      return res.data;
    },
    enabled: !!supplierId && !!productSupplierId,
  });
}
