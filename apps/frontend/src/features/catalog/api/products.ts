import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Category } from '@/features/catalog/api/categories';

export type ProductStatus = 'draft' | 'active' | 'archived';

export interface ProductMedia {
  id: number;
  collection_name: string;
  name: string;
  file_name: string;
  mime_type: string | null;
  size: number;
  url: string | null;
}

export interface ProductSupplierSummary {
  id: number;
  supplier_id: number;
  supplier?: { id: number; name: string };
  supplier_sku: string | null;
  price_minor: number;
  currency_code: string;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  description: string | null;
  brand: string | null;
  sku: string;
  slug: string | null;
  status: ProductStatus;
  purchase_price_minor: number;
  recommended_price_minor: number | null;
  selling_price_minor: number;
  cost_minor: number;
  currency_code: string;
  profit_minor: number;
  margin_pct: number | null;
  attributes: Record<string, string | number | boolean | null>;
  media: ProductMedia[];
  product_suppliers?: ProductSupplierSummary[];
  created_at: string;
  updated_at: string;
}

export interface ProductInput {
  name: string;
  description?: string;
  brand?: string;
  category_id: number;
  sku: string;
  status?: ProductStatus;
  purchase_price_minor?: number;
  recommended_price_minor?: number;
  selling_price_minor?: number;
  cost_minor?: number;
  currency_code?: string;
  attributes?: Record<string, string | number | boolean | null>;
  reason?: string;
}

const PRODUCTS_KEY = ['catalog', 'products'];

export function useProducts() {
  return useQuery({
    queryKey: PRODUCTS_KEY,
    queryFn: async () => {
      const res = await api.get<Product[]>('/api/organization/products');
      return res.data;
    },
  });
}

export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, id],
    queryFn: async () => {
      const res = await api.get<Product>(`/api/organization/products/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ProductInput) => {
      const res = await api.post<Product>('/api/organization/products', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<ProductInput> & { id: number }) => {
      const res = await api.put<Product>(`/api/organization/products/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}
