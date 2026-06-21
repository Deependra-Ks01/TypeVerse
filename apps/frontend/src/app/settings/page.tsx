'use client';

import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { useThemeStore } from '@/stores/theme-store';
import { THEMES } from '@typeverse/shared';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme } = useThemeStore();
  const { user } = useAuthStore();

  const handleThemeChange = async (newTheme: typeof theme) => {
    setTheme(newTheme);
    if (user) {
      try {
        await api.patch('/users/settings', { theme: newTheme });
      } catch {
        // Theme saved locally even if API fails
      }
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <Card className="p-6">
          <h2 className="font-semibold mb-4">Theme</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {THEMES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleThemeChange(t.value)}
                className={cn(
                  'p-4 rounded-lg border text-left transition-all hover:border-primary',
                  theme === t.value && 'border-primary bg-primary/10',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t.label}</span>
                  {theme === t.value && <Check className="h-4 w-4 text-primary" />}
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
