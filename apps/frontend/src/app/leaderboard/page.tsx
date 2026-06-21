'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import type { LeaderboardEntry } from '@typeverse/shared';
import { Trophy, Medal } from 'lucide-react';

const periods = ['global', 'weekly', 'monthly'] as const;

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<string>('global');

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', period],
    queryFn: () => api.get<{ data: LeaderboardEntry[] }>(`/leaderboard/${period}`, false),
  });

  const entries = data?.data || [];

  const rankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
    return <span className="w-5 text-center text-muted-foreground">{rank}</span>;
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Leaderboard</h1>

        <div className="flex gap-2 mb-6">
          {periods.map((p) => (
            <Button key={p} variant={period === p ? 'default' : 'outline'} size="sm"
              onClick={() => setPeriod(p)} className="capitalize">
              {p}
            </Button>
          ))}
        </div>

        <Card className="overflow-hidden">
          <div className="grid grid-cols-6 gap-4 p-4 border-b text-sm font-medium text-muted-foreground">
            <span>Rank</span><span>Name</span><span>Level</span><span>WPM</span><span>Accuracy</span><span>Country</span>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No entries yet. Be the first!</div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.userId}
                className={cn(
                  'grid grid-cols-6 gap-4 p-4 border-b items-center hover:bg-secondary/50 transition-colors',
                  entry.rank <= 3 && 'bg-primary/5',
                )}
              >
                <div className="flex items-center gap-2">{rankIcon(entry.rank)}</div>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full gradient-bg flex items-center justify-center text-xs font-bold text-primary-foreground">
                    {entry.displayName[0]?.toUpperCase()}
                  </div>
                  <span className="font-medium">{entry.displayName}</span>
                </div>
                <span>Lv.{entry.level}</span>
                <span className="font-bold text-primary">{entry.wpm}</span>
                <span>{entry.accuracy}%</span>
                <span className="text-muted-foreground">{entry.country || '—'}</span>
              </div>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}
