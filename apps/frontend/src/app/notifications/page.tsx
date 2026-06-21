'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect } from 'next/navigation';
import type { Notification } from '@typeverse/shared';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
  const { user, loading } = useAuthStore();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<{ data: Notification[]; unreadCount: number }>('/notifications'),
    enabled: !!user,
  });

  const markAllRead = useMutation({
    mutationFn: () => api.patch('/notifications/read-all', {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (!loading && !user) redirect('/login');

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Notifications</h1>
          {(data?.unreadCount || 0) > 0 && (
            <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
              Mark all read
            </Button>
          )}
        </div>

        <div className="space-y-2">
          {(data?.data || []).length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">No notifications yet</Card>
          ) : (
            data?.data.map((n) => (
              <Card key={n.id} className={cn('p-4', !n.read && 'border-primary/50 bg-primary/5')}>
                <h3 className="font-medium">{n.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
