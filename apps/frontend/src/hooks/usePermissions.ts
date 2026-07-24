import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface Permission {
  id: number;
  name: string;
}

export function usePermissions() {
  return useQuery({
    queryKey: ['organization', 'permissions'],
    queryFn: async () => {
      const res = await api.get<Permission[]>('/api/organization/permissions');
      return res.data;
    },
  });
}
