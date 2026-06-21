'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useParams } from 'next/navigation';
import { getInitials } from '@/lib/utils';
import { XP_FOR_LEVEL } from '@typeverse/shared';

export default function ProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', id],
    queryFn: () => api.get<Record<string, unknown>>(`/profile/${id}`, false),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">Profile not found</div>
      </div>
    );
  }

  const level = profile.level as number;
  const xp = profile.xp as number;
  const xpProgress = ((xp - XP_FOR_LEVEL(level)) / (XP_FOR_LEVEL(level + 1) - XP_FOR_LEVEL(level))) * 100;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="p-8 mb-8">
          <div className="flex items-start gap-6">
            <div className="h-20 w-20 rounded-full gradient-bg flex items-center justify-center text-2xl font-bold text-primary-foreground">
              {getInitials(profile.displayName as string)}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{profile.displayName as string}</h1>
              {(profile.bio as string | undefined) && (
                <p className="text-muted-foreground mt-1">{profile.bio as string}</p>
              )}
              <div className="flex gap-4 mt-3 text-sm">
                <span>Level {level}</span>
                <span>{profile.country as string || 'Unknown'}</span>
                <span>{profile.totalTests as number} tests</span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1">
                  <span>Level Progress</span>
                  <span>{Math.round(xpProgress)}%</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full gradient-bg" style={{ width: `${xpProgress}%` }} />
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Best WPM', value: profile.bestWpm },
            { label: 'Avg WPM', value: Math.round(profile.averageWpm as number) },
            { label: 'Accuracy', value: `${Math.round(profile.averageAccuracy as number)}%` },
            { label: 'Streak', value: `${profile.currentStreak} days` },
          ].map((stat) => (
            <Card key={stat.label} className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-xl font-bold mt-1">{stat.value as string | number}</p>
            </Card>
          ))}
        </div>

        {(profile.badges as { slug: string; name: string; icon: string }[])?.length > 0 && (
          <Card className="p-6">
            <h2 className="font-semibold mb-4">Badges</h2>
            <div className="flex flex-wrap gap-3">
              {(profile.badges as { slug: string; name: string; icon: string }[]).map((badge) => (
                <div key={badge.slug} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary">
                  <span>{badge.icon}</span>
                  <span className="text-sm">{badge.name}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
