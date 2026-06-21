'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { StoreItem } from '@typeverse/shared';
import { Coins, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function StorePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: items } = useQuery({
    queryKey: ['store'],
    queryFn: () => api.get<StoreItem[]>('/store', !!user),
  });

  const purchase = useMutation({
    mutationFn: (id: string) => api.post(`/store/purchase/${id}`, {}),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['store'] }),
  });

  const categories = ['keyboard_theme', 'avatar', 'profile_border', 'effect'] as const;
  const categoryLabels: Record<string, string> = {
    keyboard_theme: 'Keyboard Themes',
    avatar: 'Avatars',
    profile_border: 'Profile Borders',
    effect: 'Effects',
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ShoppingBag className="h-8 w-8" /> Store
            </h1>
            <p className="text-muted-foreground">Spend coins on cosmetics and effects</p>
          </div>
        </div>

        {categories.map((category) => {
          const categoryItems = (items || []).filter((i) => i.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="mb-10">
              <h2 className="text-xl font-semibold mb-4">{categoryLabels[category]}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryItems.map((item) => (
                  <Card key={item.id} className={cn('p-6', item.isOwned && 'border-success/50')}>
                    <div className="h-24 rounded-lg bg-secondary/50 mb-4 flex items-center justify-center text-3xl">
                      {item.category === 'avatar' ? '⚡' : item.category === 'effect' ? '✨' : '🎨'}
                    </div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="flex items-center gap-1 text-sm font-medium">
                        <Coins className="h-4 w-4 text-warning" /> {item.price}
                      </span>
                      {item.isOwned ? (
                        <span className="text-sm text-success">Owned</span>
                      ) : (
                        <Button
                          size="sm"
                          disabled={!user || purchase.isPending}
                          onClick={() => purchase.mutate(item.id)}
                        >
                          Purchase
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
