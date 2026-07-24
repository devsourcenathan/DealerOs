import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Product } from '@/features/catalog/api/products';

export interface SupplierContact {
  id: number;
  supplier_id: number;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean;
}

export interface ProductSupplierTariff {
  id: number;
  product_id: number;
  supplier_id: number;
  supplier_sku: string | null;
  price_minor: number;
  currency_code: string;
  notes: string | null;
  product?: Product;
}

export interface Supplier {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  notes: string | null;
  status: 'active' | 'inactive';
  contacts: SupplierContact[];
  product_suppliers?: ProductSupplierTariff[];
}

export interface SupplierInput {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  notes?: string;
  status?: 'active' | 'inactive';
}

const SUPPLIERS_KEY = ['suppliers'];

export function useSuppliers() {
  return useQuery({
    queryKey: SUPPLIERS_KEY,
    queryFn: async () => {
      const res = await api.get<Supplier[]>('/api/organization/suppliers');
      return res.data;
    },
  });
}

export function useSupplier(id: number | undefined) {
  return useQuery({
    queryKey: [...SUPPLIERS_KEY, id],
    queryFn: async () => {
      const res = await api.get<Supplier>(`/api/organization/suppliers/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: SupplierInput) => {
      const res = await api.post<Supplier>('/api/organization/suppliers', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<SupplierInput> & { id: number }) => {
      const res = await api.put<Supplier>(`/api/organization/suppliers/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/suppliers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUPPLIERS_KEY });
    },
  });
}

interface SupplierContactInput {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  is_primary?: boolean;
}

export function useCreateSupplierContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ supplierId, ...data }: SupplierContactInput & { supplierId: number }) => {
      const res = await api.post<SupplierContact>(`/api/organization/suppliers/${supplierId}/contacts`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SUPPLIERS_KEY, variables.supplierId] });
    },
  });
}

export function useDeleteSupplierContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ supplierId, contactId }: { supplierId: number; contactId: number }) => {
      await api.delete(`/api/organization/suppliers/${supplierId}/contacts/${contactId}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SUPPLIERS_KEY, variables.supplierId] });
    },
  });
}
