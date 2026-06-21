import { z } from 'zod';
import { PASSWORD_REGEX } from '../constants';

export const emailSchema = z.string().email('Invalid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/, 'Password must contain at least one special character');

export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const profileUpdateSchema = z.object({
  displayName: z.string().min(2).max(50).optional(),
  bio: z.string().max(500).optional(),
  country: z.string().max(100).optional(),
  favoriteMode: z.enum(['time', 'words', 'quote', 'custom', 'programming']).optional(),
  isPublic: z.boolean().optional(),
  socialLinks: z.record(z.string()).optional(),
});

export const keyEventSchema = z.object({
  key: z.string(),
  timestamp: z.number(),
  correct: z.boolean(),
  expected: z.string().optional(),
});

export const submitTypingSchema = z.object({
  mode: z.enum(['time', 'words', 'quote', 'custom', 'programming']),
  duration: z.number().optional(),
  wordCount: z.number().optional(),
  text: z.string().min(1),
  typedText: z.string(),
  keyEvents: z.array(keyEventSchema),
  startedAt: z.number(),
  completedAt: z.number(),
  programmingLanguage: z.enum(['java', 'python', 'javascript', 'cpp', 'sql']).optional(),
});

export const customTextSchema = z.object({
  text: z.string().min(10, 'Text must be at least 10 characters').max(5000),
});

export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const themeSchema = z.enum(['dark', 'light', 'cyberpunk', 'minimal', 'matrix', 'glassmorphism']);

export const adminQuoteSchema = z.object({
  text: z.string().min(10).max(1000),
  author: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
});

export const adminChallengeSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(500),
  type: z.enum(['tests', 'accuracy', 'words', 'score']),
  target: z.number().min(1),
  rewardXp: z.number().min(0),
  rewardCoins: z.number().min(0),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SubmitTypingInput = z.infer<typeof submitTypingSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export function getPasswordStrength(password: string): {
  score: number;
  label: 'weak' | 'fair' | 'good' | 'strong';
} {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score++;
  if (password.length >= 16) score++;

  if (score <= 2) return { score: score / 7, label: 'weak' };
  if (score <= 4) return { score: score / 7, label: 'fair' };
  if (score <= 5) return { score: score / 7, label: 'good' };
  return { score: score / 7, label: 'strong' };
}

export function validatePassword(password: string): boolean {
  return PASSWORD_REGEX.test(password);
}
