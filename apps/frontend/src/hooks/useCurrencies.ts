import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface Currency {
  id: number;
  name: string;
  code: string;
  symbol: string;
  decimal_places: number;
}

export function useCurrencies() {
  return useQuery({
    queryKey: ['organization', 'currencies'],
    queryFn: async () => {
      const res = await api.get<Currency[]>('/api/organization/currencies');
      return res.data;
    },
  });
}
