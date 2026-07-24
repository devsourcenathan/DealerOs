import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface OrganizationSettingsResponse {
  slug: string | null;
  currency: { code: string; symbol: string; decimal_places: number } | null;
}

const DEFAULT_CURRENCY = { code: 'XXX', symbol: '', decimal_places: 2 };

function useOrganizationSettings() {
  return useQuery({
    queryKey: ['organization', 'settings'],
    queryFn: async () => {
      const res = await api.get<OrganizationSettingsResponse>('/api/organization/settings');
      return res.data;
    },
  });
}

export function useOrganizationCurrency() {
  const { data } = useOrganizationSettings();
  return data?.currency || DEFAULT_CURRENCY;
}

export function useOrganizationSlug() {
  const { data } = useOrganizationSettings();
  return data?.slug || null;
}
