'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema, loginSchema, forgotPasswordSchema, getPasswordStrength, type SignupInput, type LoginInput } from '@typeverse/shared';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useState } from 'react';
import { loginWithEmail, signupWithEmail, loginWithGoogle, resetPassword } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password);
  const colors = {
    weak: 'bg-destructive',
    fair: 'bg-warning',
    good: 'bg-primary',
    strong: 'bg-success',
  };

  return (
    <div className="space-y-1">
      <div className="flex gap-1 h-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              'flex-1 rounded-full transition-colors',
              score > i / 4 ? colors[label] : 'bg-secondary',
            )}
          />
        ))}
      </div>
      <p className="text-xs text-muted-foreground capitalize">{label} password</p>
    </div>
  );
}

function getAuthErrorMessage(error: unknown, fallback: string) {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not enabled for this project. Enable Authentication and the Email/Password sign-in provider in Firebase Console.';
    case 'auth/email-already-in-use':
      return 'An account already exists for this email. Try signing in instead.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before it finished.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled in Firebase Console.';
    default:
      return error instanceof Error ? error.message : fallback;
  }
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    setError('');
    try {
      await loginWithEmail(data.email, data.password);
      router.push('/dashboard');
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      router.push('/dashboard');
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Google login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>}
      <div>
        <label className="text-sm font-medium">Email</label>
        <Input {...register('email')} type="email" placeholder="you@example.com" className="mt-1" />
        {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Password</label>
        <Input {...register('password')} type="password" placeholder="••••••••" className="mt-1" />
        {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
      </div>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm text-primary hover:underline">Forgot password?</Link>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign In'}
      </Button>
      <div className="relative">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>
      <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={loading}>
        Continue with Google
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-primary hover:underline">Sign up</Link>
      </p>
    </motion.form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });
  const password = watch('password', '');

  const onSubmit = async (data: SignupInput) => {
    setLoading(true);
    setError('');
    try {
      await signupWithEmail(data.email, data.password, data.name);
      router.push('/verify-email');
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Signup failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>}
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input {...register('name')} placeholder="John Doe" className="mt-1" />
        {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Email</label>
        <Input {...register('email')} type="email" placeholder="you@example.com" className="mt-1" />
        {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Password</label>
        <Input {...register('password')} type="password" placeholder="••••••••" className="mt-1" />
        {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
        {password && <div className="mt-2"><PasswordStrengthMeter password={password} /></div>}
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creating account...' : 'Create Account'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-primary hover:underline">Sign in</Link>
      </p>
    </motion.form>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: { email: string }) => {
    setLoading(true);
    setError('');
    try {
      await resetPassword(data.email);
      setSuccess(true);
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Failed to send reset email'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-4">
        <p className="text-success">Password reset email sent! Check your inbox.</p>
        <Link href="/login"><Button variant="outline">Back to Login</Button></Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>}
      <div>
        <label className="text-sm font-medium">Email</label>
        <Input {...register('email')} type="email" placeholder="you@example.com" className="mt-1" />
        {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Sending...' : 'Send Reset Link'}
      </Button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-primary hover:underline">Back to login</Link>
      </p>
    </form>
  );
}
