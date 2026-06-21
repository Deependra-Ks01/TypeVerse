'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect } from 'next/navigation';
import { CheckCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: string;
  target: number;
  rewardXp: number;
  rewardCoins: number;
  progress: number;
  completed: boolean;
}

export default function ChallengesPage() {
  const { user, loading } = useAuthStore();

  const { data: challenges } = useQuery({
    queryKey: ['challenges'],
    queryFn: () => api.get<Challenge[]>('/challenges/daily'),
    enabled: !!user,
  });

  if (!loading && !user) redirect('/login');

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Daily Challenges</h1>
        <p className="text-muted-foreground mb-8">Complete challenges for bonus XP and coins</p>

        <div className="grid md:grid-cols-2 gap-4">
          {(challenges || []).map((challenge) => (
            <Card key={challenge.id} className={cn('p-6', challenge.completed && 'border-success/50')}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold flex items-center gap-2">
                    {challenge.completed ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" />
                    )}
                    {challenge.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">{challenge.description}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>{challenge.progress} / {challenge.target}</span>
                  <span className="text-primary">+{challenge.rewardXp} XP · +{challenge.rewardCoins} coins</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full gradient-bg transition-all"
                    style={{ width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
