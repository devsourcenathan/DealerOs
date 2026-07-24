import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface DuplicateCandidateProduct {
  id: number;
  name: string;
  sku: string;
}

export interface DuplicateCandidate {
  score: number;
  product_a: DuplicateCandidateProduct;
  product_b: DuplicateCandidateProduct;
}

export function useDuplicateProducts() {
  return useQuery({
    queryKey: ['catalog', 'products', 'duplicates'],
    queryFn: async () => {
      const res = await api.get<DuplicateCandidate[]>('/api/organization/products/duplicates');
      return res.data;
    },
  });
}
