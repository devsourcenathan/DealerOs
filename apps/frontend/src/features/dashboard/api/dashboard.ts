import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface DashboardTotals {
  products: number;
  categories: number;
  suppliers: number;
  active_products: number;
}

export interface DashboardTopMarginProduct {
  id: number;
  name: string;
  margin_pct: number;
}

export interface DashboardPriceEvolutionPoint {
  date: string;
  count: number;
}

export interface DashboardTopSupplier {
  supplier: string | null;
  product_count: number;
}

export interface DashboardRecentOrder {
  id: number;
  client_id: number;
  client?: { id: number; name: string };
  order_number: string;
  status: string;
  total_minor: number;
  currency_code: string;
  ordered_at: string;
}

export interface DashboardData {
  totals: DashboardTotals;
  currency_code: string | null;
  total_catalog_value_minor: number;
  average_margin_pct: number | null;
  top_margin_products: DashboardTopMarginProduct[];
  price_evolution: DashboardPriceEvolutionPoint[];
  top_suppliers_by_product_count: DashboardTopSupplier[];
  revenue_minor_30d: number;
  recent_orders: DashboardRecentOrder[];
}

export function useDashboard() {
  return useQuery({
    queryKey: ['organization', 'dashboard'],
    queryFn: async () => {
      const res = await api.get<DashboardData>('/api/organization/dashboard');
      return res.data;
    },
  });
}
