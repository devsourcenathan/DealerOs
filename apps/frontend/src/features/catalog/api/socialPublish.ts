import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';

export type SocialChannel = 'facebook' | 'instagram' | 'whatsapp' | 'telegram';

interface SocialPublishResult {
  success: boolean;
  url: string | null;
}

export function usePublishToSocial() {
  return useMutation({
    mutationFn: async ({ productId, channel }: { productId: number; channel: SocialChannel }) => {
      const res = await api.post<SocialPublishResult>(`/api/organization/products/${productId}/publish/${channel}`);
      return res.data;
    },
  });
}
