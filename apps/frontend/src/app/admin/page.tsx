'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect } from 'next/navigation';
import type { AdminStats } from '@typeverse/shared';
import { Users, Activity, BarChart3, TrendingUp } from 'lucide-react';

export default function AdminPage() {
  const { user, dbUser, loading } = useAuthStore();
  const isAdmin = (dbUser as { role?: string })?.role === 'ADMIN';

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<AdminStats>('/admin/stats'),
    enabled: isAdmin,
  });

  if (!loading && !user) redirect('/login');
  if (!loading && user && !isAdmin) redirect('/dashboard');

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, icon: Users },
        { label: 'Active Today', value: stats.activeUsersToday, icon: Activity },
        { label: 'Total Tests', value: stats.totalTests, icon: BarChart3 },
        { label: 'Tests Today', value: stats.testsToday, icon: TrendingUp },
        { label: 'Avg WPM', value: stats.averageWpm, icon: BarChart3 },
        { label: 'Retention', value: `${stats.retentionRate}%`, icon: TrendingUp },
      ]
    : [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {statCards.map((s) => (
            <Card key={s.label} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-bold mt-1">{s.value}</p>
                </div>
                <s.icon className="h-8 w-8 text-primary opacity-50" />
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Site Statistics</h2>
          <p className="text-muted-foreground">
            New users this week: <strong>{stats?.newUsersThisWeek || 0}</strong>
          </p>
        </Card>
      </div>
    </div>
  );
}
