'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useTypingStore, calculateLiveWpm } from '@/stores/typing-store';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { KeyAnalytics, KeyEvent, TypingSessionResult } from '@typeverse/shared';

interface TypingEngineProps {
  onComplete?: (result: TypingSessionResult) => void;
}

export function TypingEngine({ onComplete }: TypingEngineProps) {
  const { user } = useAuthStore();
  const {
    testText, isActive, isFinished, startedAt, typedText, keyEvents,
    currentIndex, mode, duration, wordCount, startTest, resetTest,
    handleKeyPress, finishTest,
  } = useTypingStore();

  const inputRef = useRef<HTMLInputElement>(null);
  const submittedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [result, setResult] = useState<TypingSessionResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const liveStats = calculateLiveWpm(typedText, testText, startedAt);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    focusInput();
  }, [testText, focusInput]);

  useEffect(() => {
    if (!isActive || mode !== 'time') return;
    setTimeLeft(duration);
    const interval = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, duration, mode]);

  useEffect(() => {
    if (isActive && mode === 'time' && timeLeft === 0) {
      finishTest();
    }
  }, [finishTest, isActive, mode, timeLeft]);

  const submitResults = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    setSubmitting(true);
    const completedAt = Date.now();
    try {
      if (!user) {
        const guestResult = createGuestResult({
          mode,
          duration: mode === 'time' ? duration : undefined,
          wordCount: mode === 'words' ? wordCount : undefined,
          text: testText,
          typedText,
          keyEvents,
          startedAt,
          completedAt,
        });
        setResult(guestResult);
        onComplete?.(guestResult);
        return;
      }

      const data = await api.post<TypingSessionResult>('/typing/submit', {
        mode,
        duration: mode === 'time' ? duration : undefined,
        wordCount: mode === 'words' ? wordCount : undefined,
        text: testText,
        typedText,
        keyEvents,
        startedAt,
        completedAt,
      });
      setResult(data);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      onComplete?.(data);
    } catch (err) {
      if (err instanceof Error && err.message.toLowerCase().includes('unauthorized')) {
        const guestResult = createGuestResult({
          mode,
          duration: mode === 'time' ? duration : undefined,
          wordCount: mode === 'words' ? wordCount : undefined,
          text: testText,
          typedText,
          keyEvents,
          startedAt,
          completedAt,
        });
        setResult(guestResult);
        onComplete?.(guestResult);
        return;
      }
      submittedRef.current = false;
      console.error('Failed to submit:', err);
    } finally {
      setSubmitting(false);
    }
  }, [duration, keyEvents, mode, onComplete, startedAt, testText, typedText, user, wordCount]);

  useEffect(() => {
    if (isFinished && !result && !submitting) {
      void submitResults();
    }
  }, [isFinished, result, submitting, submitResults]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!isActive && !isFinished && e.key.length === 1) {
      startTest();
    }
    if (isActive) {
      e.preventDefault();
      handleKeyPress(e.key);
    }
  };

  const getCharClass = (index: number) => {
    if (index < typedText.length) {
      return typedText[index] === testText[index]
        ? 'text-success'
        : 'text-destructive bg-destructive/20';
    }
    if (index === currentIndex) return 'bg-primary/30 border-b-2 border-primary';
    return 'text-muted-foreground';
  };

  if (!testText) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Select a test mode and click Start to begin.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4" onClick={focusInput}>
      <input
        ref={inputRef}
        className="absolute opacity-0 pointer-events-none"
        onKeyDown={onKeyDown}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label="Typing input"
      />

      <div className="flex items-center justify-between text-sm">
        <div className="flex gap-6">
          {isActive && (
            <>
              <span>WPM: <strong className="text-primary">{liveStats.wpm}</strong></span>
              <span>Accuracy: <strong className="text-success">{liveStats.accuracy}%</strong></span>
            </>
          )}
        </div>
        {mode === 'time' && isActive && (
          <motion.span
            key={timeLeft}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-mono font-bold text-primary"
          >
            {timeLeft}s
          </motion.span>
        )}
      </div>

      <Card className="p-6 cursor-text min-h-[120px]">
        <CardContent className="p-0">
          <p className="font-mono text-lg leading-relaxed break-all">
            {testText.split('').map((char, i) => (
              <span key={i} className={cn('transition-colors', getCharClass(i))}>
                {char}
              </span>
            ))}
          </p>
        </CardContent>
      </Card>

      {!isActive && !isFinished && (
        <p className="text-center text-muted-foreground text-sm">
          Click here or start typing to begin...
        </p>
      )}

      <AnimatePresence>
        {isFinished && result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <StatCard label="WPM" value={result.metrics.wpm.toString()} highlight />
            <StatCard label="Accuracy" value={`${result.metrics.accuracy}%`} />
            <StatCard label="XP Earned" value={`+${result.xpEarned}`} />
            <StatCard label="Coins" value={`+${result.coinsEarned}`} />
          </motion.div>
        )}
      </AnimatePresence>

      {isFinished && (
        <div className="flex justify-center gap-4">
          <Button onClick={() => { resetTest(); setResult(null); submittedRef.current = false; focusInput(); }}>
            Try Again
          </Button>
          {user && result && (
            <Button variant="outline" asChild>
              <a href={`/replay/${result.id}`}>View Replay</a>
            </Button>
          )}
        </div>
      )}

      {isFinished && result?.insights && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">AI Insights</h3>
          <ul className="space-y-2">
            {result.insights.map((insight) => (
              <li
                key={insight.id}
                className={cn(
                  'text-sm p-2 rounded-lg',
                  insight.severity === 'success' && 'bg-success/10 text-success',
                  insight.severity === 'warning' && 'bg-warning/10 text-warning',
                  insight.severity === 'info' && 'bg-secondary',
                )}
              >
                {insight.message}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function createGuestResult(input: {
  mode: TypingSessionResult['mode'];
  duration?: number;
  wordCount?: number;
  text: string;
  typedText: string;
  keyEvents: KeyEvent[];
  startedAt: number;
  completedAt: number;
}): TypingSessionResult {
  const metrics = calculateMetrics(input);

  return {
    id: 'guest-session',
    mode: input.mode,
    duration: input.duration,
    wordCount: input.wordCount,
    text: input.text,
    metrics,
    keyAnalytics: buildKeyAnalytics(input.keyEvents, input.typedText.length),
    insights: [
      {
        id: 'guest',
        category: 'accuracy',
        message: 'Sign in to save this result, earn XP, track streaks, and view replays.',
        severity: 'info',
      },
    ],
    xpEarned: 0,
    coinsEarned: 0,
    completedAt: new Date(input.completedAt).toISOString(),
  };
}

function calculateMetrics(input: {
  text: string;
  typedText: string;
  keyEvents: KeyEvent[];
  startedAt: number;
  completedAt: number;
}): TypingSessionResult['metrics'] {
  const durationMinutes = Math.max((input.completedAt - input.startedAt) / 60000, 0);
  const totalTyped = input.typedText.length;
  const correctChars = input.typedText.split('').filter((char, index) => char === input.text[index]).length;
  const errors = totalTyped - correctChars;
  const backspaceCount = input.keyEvents.filter((event) => event.key === 'Backspace').length;
  const intervals = input.keyEvents
    .slice(1)
    .filter((event) => event.key !== 'Backspace')
    .map((event, index) => event.timestamp - input.keyEvents[index].timestamp)
    .filter((interval) => interval <= 2000);
  const averageKeyInterval =
    intervals.length > 0 ? intervals.reduce((total, interval) => total + interval, 0) / intervals.length : 0;

  return {
    wpm: round(durationMinutes > 0 ? (correctChars / 5) / durationMinutes : 0),
    rawWpm: round(durationMinutes > 0 ? (totalTyped / 5) / durationMinutes : 0),
    accuracy: round(totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100),
    cpm: round(durationMinutes > 0 ? correctChars / durationMinutes : 0),
    errorRate: round(totalTyped > 0 ? (errors / totalTyped) * 100 : 0),
    consistencyScore: 100,
    reactionTime: input.keyEvents[0] ? Math.round(input.keyEvents[0].timestamp - input.startedAt) : 0,
    backspaceCount,
    idleTimeMs: 0,
    averageKeyInterval: Math.round(averageKeyInterval),
    wordCompletionSpeed: round(durationMinutes > 0 ? input.text.split(/\s+/).filter(Boolean).length / durationMinutes : 0),
  };
}

function buildKeyAnalytics(keyEvents: KeyEvent[], totalTyped: number): KeyAnalytics[] {
  const keyMap = new Map<string, { count: number; errors: number }>();

  keyEvents.forEach((event) => {
    if (event.key === 'Backspace' || event.key.length > 1) return;
    const key = event.key.toLowerCase();
    const current = keyMap.get(key) || { count: 0, errors: 0 };
    keyMap.set(key, {
      count: current.count + 1,
      errors: current.errors + (event.correct ? 0 : 1),
    });
  });

  return Array.from(keyMap.entries()).map(([key, value]) => ({
    key,
    count: value.count,
    errors: value.errors,
    avgIntervalMs: 0,
    usagePercent: totalTyped > 0 ? round((value.count / totalTyped) * 100) : 0,
  }));
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function StatCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Card className="p-4 text-center">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={cn('text-2xl font-bold mt-1', highlight && 'gradient-text')}>{value}</p>
    </Card>
  );
}
