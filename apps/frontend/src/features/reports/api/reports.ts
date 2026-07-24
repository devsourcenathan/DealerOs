import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface ReportTopClient {
  id: number;
  name: string;
  paid_minor: number;
}

export interface ReportData {
  from: string;
  to: string;
  currency_code: string | null;
  revenue_minor: number;
  expenses_minor: number;
  profit_minor: number;
  orders_by_status: Record<string, number>;
  top_clients: ReportTopClient[];
}

export function useReports(from?: string, to?: string) {
  return useQuery({
    queryKey: ['organization', 'reports', from, to],
    queryFn: async () => {
      const res = await api.get<ReportData>('/api/organization/reports', { params: { from, to } });
      return res.data;
    },
  });
}
