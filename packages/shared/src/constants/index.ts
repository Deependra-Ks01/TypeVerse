import type {
  BadgeSlug,
  ProgrammingLanguage,
  TestMode,
  ThemeName,
  TimeDuration,
  WordCount,
} from '../types';

export const APP_NAME = 'TypeVerse';
export const APP_TAGLINE = 'Level Up Your Typing Skills.';

export const TIME_DURATIONS: TimeDuration[] = [15, 30, 60, 120];
export const WORD_COUNTS: WordCount[] = [10, 25, 50, 100];

export const PROGRAMMING_LANGUAGES: {
  value: ProgrammingLanguage;
  label: string;
}[] = [
  { value: 'java', label: 'Java' },
  { value: 'python', label: 'Python' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'cpp', label: 'C++' },
  { value: 'sql', label: 'SQL' },
];

export const TEST_MODES: { value: TestMode; label: string; description: string }[] = [
  { value: 'time', label: 'Time', description: 'Race against the clock' },
  { value: 'words', label: 'Words', description: 'Type a fixed word count' },
  { value: 'quote', label: 'Quote', description: 'Type famous quotes' },
  { value: 'custom', label: 'Custom', description: 'Use your own text' },
  { value: 'programming', label: 'Code', description: 'Practice with code snippets' },
];

export const THEMES: { value: ThemeName; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'cyberpunk', label: 'Cyberpunk' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'matrix', label: 'Matrix' },
  { value: 'glassmorphism', label: 'Glass' },
];

export const XP_PER_LEVEL = (level: number): number => Math.floor(100 * Math.pow(1.15, level - 1));

export const LEVEL_FROM_XP = (xp: number): number => {
  let level = 1;
  let totalXpNeeded = 0;
  while (level < 100) {
    totalXpNeeded += XP_PER_LEVEL(level);
    if (xp < totalXpNeeded) break;
    level++;
  }
  return level;
};

export const XP_FOR_LEVEL = (level: number): number => {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += XP_PER_LEVEL(i);
  }
  return total;
};

export const BADGES: Record<
  BadgeSlug,
  { name: string; description: string; icon: string; xpRequired?: number; wpmRequired?: number }
> = {
  beginner: {
    name: 'Beginner',
    description: 'Complete your first typing test',
    icon: '🌱',
  },
  fast_fingers: {
    name: 'Fast Fingers',
    description: 'Reach 60 WPM',
    icon: '⚡',
    wpmRequired: 60,
  },
  accuracy_master: {
    name: 'Accuracy Master',
    description: 'Achieve 98% accuracy in a test',
    icon: '🎯',
  },
  night_owl: {
    name: 'Night Owl',
    description: 'Complete a test after midnight',
    icon: '🦉',
  },
  wpm_100_club: {
    name: '100 WPM Club',
    description: 'Reach 100 WPM',
    icon: '🏆',
    wpmRequired: 100,
  },
  marathon_typer: {
    name: 'Marathon Typer',
    description: 'Complete 100 typing tests',
    icon: '🏃',
  },
};

export const KEYBOARD_LAYOUT = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['CapsLock', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Ctrl', 'Alt', 'Space', 'Alt', 'Ctrl'],
];

export const DEFAULT_QUOTES = [
  'The only way to do great work is to love what you do.',
  'Innovation distinguishes between a leader and a follower.',
  'Stay hungry, stay foolish.',
  'The future belongs to those who believe in the beauty of their dreams.',
  'It does not matter how slowly you go as long as you do not stop.',
  'Success is not final, failure is not fatal: it is the courage to continue that counts.',
  'Believe you can and you are halfway there.',
  'The best time to plant a tree was twenty years ago. The second best time is now.',
];

export const COINS_PER_TEST = 5;
export const XP_PER_TEST_BASE = 25;
export const XP_STREAK_BONUS = 10;
export const XP_ACCURACY_BONUS_THRESHOLD = 95;
export const XP_ACCURACY_BONUS = 15;

export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export const API_ROUTES = {
  AUTH: {
    SYNC: '/auth/sync',
    ME: '/auth/me',
  },
  USERS: '/users',
  TYPING: {
    SUBMIT: '/typing/submit',
    SESSIONS: '/typing/sessions',
    SESSION: (id: string) => `/typing/sessions/${id}`,
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    INSIGHTS: '/analytics/insights',
    HEATMAP: '/analytics/heatmap',
  },
  CHALLENGES: {
    DAILY: '/challenges/daily',
    COMPLETE: (id: string) => `/challenges/${id}/complete`,
  },
  ACHIEVEMENTS: '/achievements',
  LEADERBOARD: (period: string) => `/leaderboard/${period}`,
  PROFILE: (id: string) => `/profile/${id}`,
  SOCIAL: {
    FOLLOW: (id: string) => `/social/follow/${id}`,
    UNFOLLOW: (id: string) => `/social/unfollow/${id}`,
    FOLLOWERS: '/social/followers',
    FOLLOWING: '/social/following',
    COMPARE: (id: string) => `/social/compare/${id}`,
  },
  NOTIFICATIONS: '/notifications',
  REPLAY: (id: string) => `/replay/${id}`,
  STORE: '/store',
  QUOTES: '/quotes',
  SNIPPETS: '/snippets',
  ADMIN: {
    STATS: '/admin/stats',
    USERS: '/admin/users',
    BAN: (id: string) => `/admin/users/${id}/ban`,
    QUOTES: '/admin/quotes',
    CHALLENGES: '/admin/challenges',
  },
} as const;

export const PRICING_PLANS = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    features: [
      'Unlimited typing tests',
      'Basic analytics',
      'Daily challenges',
      'Global leaderboard',
      '5 themes',
      'Achievement system',
    ],
    highlighted: true,
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How is WPM calculated?',
    answer:
      'WPM (Words Per Minute) is calculated using the standard formula: (correct characters / 5) / time in minutes. Only correctly typed characters count toward your WPM.',
  },
  {
    question: 'How does the XP system work?',
    answer:
      'You earn XP by completing tests, maintaining daily streaks, finishing challenges, and hitting accuracy milestones. XP accumulates to level you up from 1 to 100.',
  },
  {
    question: 'Can I practice with my own text?',
    answer:
      'Yes! Use Custom Text mode to paste any text you want to practice with, or try Programming mode for code snippets in multiple languages.',
  },
  {
    question: 'Is TypeVerse free?',
    answer:
      'TypeVerse is completely free with all core features included. Premium cosmetics and themes will be available in the store using coins you earn.',
  },
  {
    question: 'How do leaderboards work?',
    answer:
      'Leaderboards rank users by their best WPM with accuracy weighting. We have global, weekly, monthly, and friends leaderboards.',
  },
];
