export type ThemeName =
  | 'dark'
  | 'light'
  | 'cyberpunk'
  | 'minimal'
  | 'matrix'
  | 'glassmorphism';

export type TestMode =
  | 'time'
  | 'words'
  | 'quote'
  | 'custom'
  | 'programming';

export type TimeDuration = 15 | 30 | 60 | 120;
export type WordCount = 10 | 25 | 50 | 100;
export type ProgrammingLanguage = 'java' | 'python' | 'javascript' | 'cpp' | 'sql';

export type LeaderboardPeriod = 'global' | 'weekly' | 'monthly' | 'friends';

export type NotificationType =
  | 'achievement_unlocked'
  | 'streak_reminder'
  | 'challenge_available'
  | 'friend_request'
  | 'level_up'
  | 'badge_earned';

export type StoreItemCategory = 'keyboard_theme' | 'avatar' | 'profile_border' | 'effect';

export type BadgeSlug =
  | 'beginner'
  | 'fast_fingers'
  | 'accuracy_master'
  | 'night_owl'
  | 'wpm_100_club'
  | 'marathon_typer';

export interface KeyEvent {
  key: string;
  timestamp: number;
  correct: boolean;
  expected?: string;
}

export interface TypingMetrics {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  cpm: number;
  errorRate: number;
  consistencyScore: number;
  reactionTime: number;
  backspaceCount: number;
  idleTimeMs: number;
  averageKeyInterval: number;
  wordCompletionSpeed: number;
}

export interface KeyAnalytics {
  key: string;
  count: number;
  errors: number;
  avgIntervalMs: number;
  usagePercent: number;
}

export interface TypingInsight {
  id: string;
  category: 'punctuation' | 'speed' | 'accuracy' | 'rhythm' | 'pattern';
  message: string;
  severity: 'info' | 'warning' | 'success';
}

export interface ChallengeDefinition {
  id: string;
  title: string;
  description: string;
  type: 'tests' | 'accuracy' | 'words' | 'score';
  target: number;
  rewardXp: number;
  rewardCoins: number;
  rewardBadge?: BadgeSlug;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  level: number;
  wpm: number;
  accuracy: number;
  country?: string;
}

export interface ReplayFrame {
  timestamp: number;
  typedText: string;
  wpm: number;
  errors: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UserProfile {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  country?: string;
  level: number;
  xp: number;
  coins: number;
  currentStreak: number;
  bestStreak: number;
  totalTests: number;
  bestWpm: number;
  averageWpm: number;
  averageAccuracy: number;
  favoriteMode?: TestMode;
  socialLinks?: Record<string, string>;
  isPublic: boolean;
  createdAt: string;
}

export interface TypingSessionResult {
  id: string;
  mode: TestMode;
  duration?: number;
  wordCount?: number;
  text: string;
  metrics: TypingMetrics;
  keyAnalytics: KeyAnalytics[];
  insights: TypingInsight[];
  xpEarned: number;
  coinsEarned: number;
  completedAt: string;
}

export interface DashboardStats {
  currentWpm: number;
  bestWpm: number;
  averageWpm: number;
  accuracy: number;
  totalTests: number;
  currentStreak: number;
  xp: number;
  level: number;
  wpmHistory: { date: string; wpm: number }[];
  accuracyHistory: { date: string; accuracy: number }[];
  activityHeatmap: { date: string; count: number }[];
}

export interface Achievement {
  id: string;
  slug: BadgeSlug;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  category: StoreItemCategory;
  price: number;
  previewUrl?: string;
  isOwned?: boolean;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface AdminStats {
  totalUsers: number;
  activeUsersToday: number;
  totalTests: number;
  testsToday: number;
  averageWpm: number;
  retentionRate: number;
  newUsersThisWeek: number;
}
