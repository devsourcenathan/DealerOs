import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface AppNotification {
  id: string;
  type: string;
  notifiable_type: string;
  notifiable_id: number;
  data: any;
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

interface NotificationsResponse {
  data: AppNotification[];
  current_page: number;
  last_page: number;
  total: number;
}

export function useNotifications() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get<NotificationsResponse>('/api/v1/organization/notifications');
      return res.data;
    },
    // Refresh every minute
    refetchInterval: 60000, 
  });

  const markAsRead = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/api/v1/organization/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      await api.patch('/api/v1/organization/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const unreadCount = query.data?.data.filter((n) => n.read_at === null).length || 0;

  return {
    ...query,
    markAsRead,
    markAllAsRead,
    unreadCount,
  };
}
