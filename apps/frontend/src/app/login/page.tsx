import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/components/auth/auth-forms';
import { Navbar } from '@/components/layout/navbar';
import Link from 'next/link';
import { Keyboard } from 'lucide-react';
import { APP_NAME } from '@typeverse/shared';

export const metadata = { title: 'Login' };

export default function LoginPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Link href="/" className="flex items-center justify-center gap-2 mb-4">
              <Keyboard className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl gradient-text">{APP_NAME}</span>
            </Link>
            <CardTitle>Welcome back</CardTitle>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
