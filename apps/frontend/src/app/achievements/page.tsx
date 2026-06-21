'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect } from 'next/navigation';
import { motion } from 'framer-motion';
import type { Achievement } from '@typeverse/shared';
import { cn } from '@/lib/utils';

export default function AchievementsPage() {
  const { user, loading } = useAuthStore();

  const { data: achievements } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => api.get<Achievement[]>('/achievements'),
    enabled: !!user,
  });

  if (!loading && !user) redirect('/login');

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Achievements</h1>
        <p className="text-muted-foreground mb-8">Unlock badges by completing milestones</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(achievements || []).map((achievement, i) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={cn(
                'p-6 text-center transition-all',
                achievement.unlockedAt ? 'border-success/50' : 'opacity-60 grayscale',
              )}>
                <div className="text-4xl mb-3">{achievement.icon}</div>
                <h3 className="font-semibold">{achievement.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                {achievement.unlockedAt && (
                  <p className="text-xs text-success mt-2">
                    Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
