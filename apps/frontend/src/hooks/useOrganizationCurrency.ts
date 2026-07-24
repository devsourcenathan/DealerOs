import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface OrganizationSettingsResponse {
  currency: { code: string; symbol: string; decimal_places: number } | null;
}

const DEFAULT_CURRENCY = { code: 'XXX', symbol: '', decimal_places: 2 };

export function useOrganizationCurrency() {
  const { data } = useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get<OrganizationSettingsResponse>('/api/organization/settings');
      return res.data;
    },
  });
  return data?.currency || DEFAULT_CURRENCY;
}
