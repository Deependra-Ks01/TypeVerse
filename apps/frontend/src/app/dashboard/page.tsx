'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect } from 'next/navigation';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts';
import { Keyboard, Target, Flame, Star, TrendingUp, Zap } from 'lucide-react';
import type { DashboardStats } from '@typeverse/shared';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { user, loading } = useAuthStore();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<DashboardStats>('/analytics/dashboard'),
    enabled: !!user,
  });

  if (!loading && !user) redirect('/login');

  const cards = stats
    ? [
        { label: 'Current WPM', value: stats.currentWpm, icon: Zap, color: 'text-primary' },
        { label: 'Best WPM', value: stats.bestWpm, icon: TrendingUp, color: 'text-success' },
        { label: 'Average WPM', value: stats.averageWpm, icon: Keyboard, color: 'text-accent' },
        { label: 'Accuracy', value: `${stats.accuracy}%`, icon: Target, color: 'text-warning' },
        { label: 'Tests Completed', value: stats.totalTests, icon: Keyboard },
        { label: 'Current Streak', value: `${stats.currentStreak} days`, icon: Flame, color: 'text-destructive' },
        { label: 'XP Earned', value: stats.xp, icon: Star, color: 'text-primary' },
        { label: 'Level', value: stats.level, icon: Star, color: 'text-success' },
      ]
    : [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Track your typing progress and analytics</p>
          </div>
          <Button asChild>
            <Link href="/test">Start Test</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="p-6 animate-pulse h-24 bg-secondary/50" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {cards.map((card) => (
                <Card key={card.label} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                      <p className={`text-2xl font-bold mt-1 ${card.color || ''}`}>{card.value}</p>
                    </div>
                    <card.icon className={`h-8 w-8 opacity-50 ${card.color || ''}`} />
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader><CardTitle>WPM Progress</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={stats?.wpmHistory || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--muted-fg)" />
                      <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-fg)" />
                      <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
                      <Line type="monotone" dataKey="wpm" stroke="var(--primary)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Accuracy Trends</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={stats?.accuracyHistory || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--muted-fg)" />
                      <YAxis domain={[80, 100]} tick={{ fontSize: 12 }} stroke="var(--muted-fg)" />
                      <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)' }} />
                      <Area type="monotone" dataKey="accuracy" stroke="var(--success)" fill="var(--success)" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle>Activity Heatmap</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {(stats?.activityHeatmap || []).map((day) => (
                    <div
                      key={day.date}
                      className="w-4 h-4 rounded-sm"
                      style={{
                        backgroundColor: `rgba(99, 102, 241, ${Math.min(day.count / 10, 1) * 0.8 + 0.1})`,
                      }}
                      title={`${day.date}: ${day.count} tests`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
