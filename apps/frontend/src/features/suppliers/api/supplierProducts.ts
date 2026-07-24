import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ProductSupplierTariff } from '@/features/suppliers/api/suppliers';

const SUPPLIERS_KEY = ['suppliers'];
const PRODUCTS_KEY = ['catalog', 'products'];

interface AttachInput {
  supplierId: number;
  product_id: number;
  supplier_sku?: string;
  price_minor: number;
  currency_code?: string;
}

export function useAttachSupplierProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ supplierId, ...data }: AttachInput) => {
      const res = await api.post<ProductSupplierTariff>(`/api/organization/suppliers/${supplierId}/products`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SUPPLIERS_KEY, variables.supplierId] });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

interface UpdateInput {
  supplierId: number;
  productSupplierId: number;
  supplier_sku?: string;
  price_minor?: number;
  reason?: string;
}

export function useUpdateSupplierProductPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ supplierId, productSupplierId, ...data }: UpdateInput) => {
      const res = await api.put<ProductSupplierTariff>(
        `/api/organization/suppliers/${supplierId}/products/${productSupplierId}`,
        data,
      );
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SUPPLIERS_KEY, variables.supplierId] });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

export function useDetachSupplierProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ supplierId, productSupplierId }: { supplierId: number; productSupplierId: number }) => {
      await api.delete(`/api/organization/suppliers/${supplierId}/products/${productSupplierId}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SUPPLIERS_KEY, variables.supplierId] });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}
