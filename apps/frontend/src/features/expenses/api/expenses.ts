import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export type ExpenseCategory = 'rent' | 'salaries' | 'supplies' | 'marketing' | 'transport' | 'utilities' | 'other';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = ['rent', 'salaries', 'supplies', 'marketing', 'transport', 'utilities', 'other'];

export interface Expense {
  id: number;
  category: ExpenseCategory;
  amount_minor: number;
  currency_code: string;
  expense_date: string;
  description: string | null;
}

export interface ExpenseInput {
  category: ExpenseCategory;
  amount_minor: number;
  expense_date: string;
  description?: string;
}

const EXPENSES_KEY = ['expenses'];

export function useExpenses() {
  return useQuery({
    queryKey: EXPENSES_KEY,
    queryFn: async () => {
      const res = await api.get<Expense[]>('/api/organization/expenses');
      return res.data;
    },
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ExpenseInput) => {
      const res = await api.post<Expense>('/api/organization/expenses', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_KEY });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<ExpenseInput> & { id: number }) => {
      const res = await api.put<Expense>(`/api/organization/expenses/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_KEY });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/organization/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXPENSES_KEY });
    },
  });
}
