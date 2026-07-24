import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

export interface AIContentSuggestions {
  title: string;
  description: string;
  hashtags: string[];
}

export function useGenerateAIContent() {
  return useMutation({
    mutationFn: async (productId: number) => {
      const res = await api.post<AIContentSuggestions>(`/api/organization/products/${productId}/ai-suggestions`);
      return res.data;
    },
  });
}
