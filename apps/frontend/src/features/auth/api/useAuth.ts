import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface User {
  id: number;
  name: string;
  email: string;
  organization_id: number | null;
  organization: { id: number; name: string } | null;
  roles: string[];
}

export function useAuth() {
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    error,
  } = useQuery<User | null>({
    queryKey: ['user'],
    queryFn: async () => {
      try {
        const response = await api.get('/api/user');
        return response.data.data; // wrapped in Resource
      } catch (err: any) {
        if (err.response?.status === 401) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
  });

  const login = useMutation({
    mutationFn: async (credentials: Record<string, string>) => {
      await api.get('/sanctum/csrf-cookie');
      await api.post('/login', credentials);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const register = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      await api.get('/sanctum/csrf-cookie');
      await api.post('/register', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const logout = useMutation({
    mutationFn: async () => {
      await api.post('/logout');
    },
    onSuccess: () => {
      queryClient.setQueryData(['user'], null);
    },
  });

  return {
    user,
    isLoading,
    error,
    login,
    register,
    logout,
  };
}
