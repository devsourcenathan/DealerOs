import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export type CategoryAttributeType = 'text' | 'number' | 'boolean' | 'select';

export interface CategoryAttribute {
  id: number;
  category_id: number;
  key: string;
  label: string;
  type: CategoryAttributeType;
  unit: string | null;
  is_required: boolean;
  options: string[] | null;
  sort_order: number;
}

export interface Category {
  id: number;
  organization_id: number;
  name: string;
  description: string | null;
  status: 'active' | 'inactive';
  category_attributes: CategoryAttribute[];
}

const CATEGORIES_KEY = ['catalog', 'categories'];

export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: async () => {
      const res = await api.get<Category[]>('/api/organization/categories');
      return res.data;
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string; description?: string; status?: string }) => {
      const res = await api.post<Category>('/api/organization/categories', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number; name?: string; description?: string; status?: string }) => {
      const res = await api.put<Category>(`/api/organization/categories/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}

interface CategoryAttributeInput {
  key: string;
  label: string;
  type: CategoryAttributeType;
  unit?: string;
  is_required?: boolean;
  options?: string[];
  sort_order?: number;
}

export function useCreateCategoryAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ categoryId, ...data }: CategoryAttributeInput & { categoryId: number }) => {
      const res = await api.post<CategoryAttribute>(`/api/organization/categories/${categoryId}/attributes`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}

export function useUpdateCategoryAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      categoryId,
      attributeId,
      ...data
    }: Partial<CategoryAttributeInput> & { categoryId: number; attributeId: number }) => {
      const res = await api.put<CategoryAttribute>(
        `/api/organization/categories/${categoryId}/attributes/${attributeId}`,
        data,
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}

export function useDeleteCategoryAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ categoryId, attributeId }: { categoryId: number; attributeId: number }) => {
      await api.delete(`/api/organization/categories/${categoryId}/attributes/${attributeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY });
    },
  });
}
