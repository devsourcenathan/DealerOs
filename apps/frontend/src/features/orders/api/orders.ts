import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];

export const ORDER_ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export interface OrderItem {
  id: number;
  product_id: number | null;
  product_name: string;
  sku: string | null;
  unit_price_minor: number;
  quantity: number;
  line_total_minor: number;
}

export interface OrderClient {
  id: number;
  name: string;
}

export type PaymentMethod = 'cash' | 'mobile_money' | 'bank_transfer' | 'card' | 'other';

export const PAYMENT_METHODS: PaymentMethod[] = ['cash', 'mobile_money', 'bank_transfer', 'card', 'other'];

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface Payment {
  id: number;
  order_id: number;
  amount_minor: number;
  currency_code: string;
  method: PaymentMethod;
  paid_at: string;
  notes: string | null;
}

export interface PaymentInput {
  amount_minor: number;
  method: PaymentMethod;
  paid_at?: string;
  notes?: string;
}

export interface Order {
  id: number;
  client_id: number;
  client?: OrderClient;
  order_number: string;
  status: OrderStatus;
  subtotal_minor: number;
  tax_minor: number;
  total_minor: number;
  currency_code: string;
  delivery_address: string | null;
  delivery_city: string | null;
  carrier: string | null;
  tracking_number: string | null;
  delivered_at: string | null;
  notes: string | null;
  ordered_at: string;
  items?: OrderItem[];
  payments?: Payment[];
  paid_amount_minor: number;
  payment_status: PaymentStatus;
}

export interface OrderItemInput {
  product_id: number;
  quantity: number;
}

export interface OrderInput {
  client_id: number;
  items: OrderItemInput[];
  notes?: string;
  delivery_address?: string;
  delivery_city?: string;
}

export interface OrderUpdateInput {
  notes?: string;
  delivery_address?: string;
  delivery_city?: string;
  carrier?: string;
  tracking_number?: string;
}

const ORDERS_KEY = ['orders'];

export function useOrders() {
  return useQuery({
    queryKey: ORDERS_KEY,
    queryFn: async () => {
      const res = await api.get<Order[]>('/api/organization/orders');
      return res.data;
    },
  });
}

export function useOrder(id: number | undefined) {
  return useQuery({
    queryKey: [...ORDERS_KEY, id],
    queryFn: async () => {
      const res = await api.get<Order>(`/api/organization/orders/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: OrderInput) => {
      const res = await api.post<Order>('/api/organization/orders', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: OrderUpdateInput & { id: number }) => {
      const res = await api.put<Order>(`/api/organization/orders/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) => {
      const res = await api.patch<Order>(`/api/organization/orders/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}

export function useCreatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, ...data }: PaymentInput & { orderId: number }) => {
      const res = await api.post<Payment>(`/api/organization/orders/${orderId}/payments`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, paymentId }: { orderId: number; paymentId: number }) => {
      await api.delete(`/api/organization/orders/${orderId}/payments/${paymentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });
}
