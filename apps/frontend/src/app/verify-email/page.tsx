'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/layout/navbar';
import { useAuthStore } from '@/stores/auth-store';
import { auth, sendEmailVerification } from '@/lib/firebase';
import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function VerifyEmailPage() {
  const { user } = useAuthStore();

  const resend = async () => {
    const firebaseAuth = auth();
    if (firebaseAuth?.currentUser) {
      await sendEmailVerification(firebaseAuth.currentUser);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-20 flex justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <Mail className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Verify your email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              We sent a verification link to <strong>{user?.email}</strong>.
              Please check your inbox and click the link to verify.
            </p>
            <Button variant="outline" onClick={resend}>Resend Email</Button>
            <p>
              <Link href="/dashboard" className="text-primary hover:underline text-sm">
                Continue to dashboard →
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
