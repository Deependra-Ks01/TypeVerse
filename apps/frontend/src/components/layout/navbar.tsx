'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Keyboard, LayoutDashboard, Trophy, Target, Store, Settings,
  LogOut, Menu, X, Bell, Shield,
} from 'lucide-react';
import { useState } from 'react';
import { APP_NAME } from '@typeverse/shared';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { logout } from '@/lib/firebase';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/test', label: 'Test', icon: Keyboard },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/challenges', label: 'Challenges', icon: Target },
  { href: '/achievements', label: 'Achievements', icon: Trophy },
  { href: '/store', label: 'Store', icon: Store },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, dbUser } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = (dbUser as { role?: string })?.role === 'ADMIN';

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="sticky top-0 z-50 glass border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Keyboard className="h-6 w-6 text-primary" />
          <span className="gradient-text">{APP_NAME}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {user &&
            navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                  pathname === link.href
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary',
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/notifications" className="p-2 rounded-lg hover:bg-secondary relative">
                <Bell className="h-5 w-5" />
              </Link>
              {isAdmin && (
                <Link href="/admin" className="p-2 rounded-lg hover:bg-secondary">
                  <Shield className="h-5 w-5" />
                </Link>
              )}
              <Link href="/settings" className="p-2 rounded-lg hover:bg-secondary">
                <Settings className="h-5 w-5" />
              </Link>
              <Link href={`/profile/${(dbUser as { id?: string })?.id || 'me'}`}>
                <div className="h-8 w-8 rounded-full gradient-bg flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {user.displayName?.[0]?.toUpperCase() || 'U'}
                </div>
              </Link>
              <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
            </>
          )}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && user && (
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden border-t p-4 space-y-1"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
                pathname === link.href ? 'bg-primary/10 text-primary' : 'hover:bg-secondary',
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </motion.nav>
      )}
    </header>
  );
}
