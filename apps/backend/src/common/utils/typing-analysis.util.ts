import type { KeyEvent, KeyAnalytics, TypingInsight } from '@typeverse/shared';

export interface AnalysisInput {
  text: string;
  typedText: string;
  keyEvents: KeyEvent[];
  startedAt: number;
  completedAt: number;
}

export interface AnalysisResult {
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
  keyAnalytics: KeyAnalytics[];
  insights: TypingInsight[];
  correctChars: number;
  totalChars: number;
}

const IDLE_THRESHOLD_MS = 2000;

export function analyzeTypingSession(input: AnalysisInput): AnalysisResult {
  const { text, typedText, keyEvents, startedAt, completedAt } = input;
  const durationMs = completedAt - startedAt;
  const durationMinutes = durationMs / 60000;

  let correctChars = 0;
  let errors = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === text[i]) correctChars++;
    else errors++;
  }

  const totalTyped = typedText.length;
  const accuracy = totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100;
  const wpm = durationMinutes > 0 ? (correctChars / 5) / durationMinutes : 0;
  const rawWpm = durationMinutes > 0 ? (totalTyped / 5) / durationMinutes : 0;
  const cpm = durationMinutes > 0 ? correctChars / durationMinutes : 0;
  const errorRate = totalTyped > 0 ? (errors / totalTyped) * 100 : 0;

  const backspaceCount = keyEvents.filter((e) => e.key === 'Backspace').length;

  const intervals: number[] = [];
  let idleTimeMs = 0;
  for (let i = 1; i < keyEvents.length; i++) {
    const gap = keyEvents[i].timestamp - keyEvents[i - 1].timestamp;
    if (gap > IDLE_THRESHOLD_MS) {
      idleTimeMs += gap;
    } else if (keyEvents[i].key !== 'Backspace') {
      intervals.push(gap);
    }
  }

  const averageKeyInterval =
    intervals.length > 0 ? intervals.reduce((a, b) => a + b, 0) / intervals.length : 0;

  const reactionTime =
    keyEvents.length > 0 ? keyEvents[0].timestamp - startedAt : 0;

  const wpmSamples: number[] = [];
  const sampleWindow = 5000;
  for (let t = startedAt; t < completedAt; t += sampleWindow) {
    const windowEnd = t + sampleWindow;
    const charsInWindow = keyEvents.filter(
      (e) => e.timestamp >= t && e.timestamp < windowEnd && e.correct && e.key !== 'Backspace',
    ).length;
    const windowMinutes = sampleWindow / 60000;
    wpmSamples.push((charsInWindow / 5) / windowMinutes);
  }

  const consistencyScore = calculateConsistency(wpmSamples);

  const words = text.split(/\s+/).filter(Boolean);
  const wordCompletionSpeed =
    words.length > 0 && durationMinutes > 0 ? words.length / durationMinutes : 0;

  const keyAnalytics = buildKeyAnalytics(keyEvents, totalTyped);
  const insights = generateInsights({
    text,
    typedText,
    keyEvents,
    durationMs,
    wpm,
    accuracy,
    backspaceCount,
    wpmSamples,
    keyAnalytics,
  });

  return {
    wpm: Math.round(wpm * 100) / 100,
    rawWpm: Math.round(rawWpm * 100) / 100,
    accuracy: Math.round(accuracy * 100) / 100,
    cpm: Math.round(cpm * 100) / 100,
    errorRate: Math.round(errorRate * 100) / 100,
    consistencyScore: Math.round(consistencyScore * 100) / 100,
    reactionTime: Math.round(reactionTime),
    backspaceCount,
    idleTimeMs,
    averageKeyInterval: Math.round(averageKeyInterval),
    wordCompletionSpeed: Math.round(wordCompletionSpeed * 100) / 100,
    keyAnalytics,
    insights,
    correctChars,
    totalChars: text.length,
  };
}

function calculateConsistency(wpmSamples: number[]): number {
  if (wpmSamples.length < 2) return 100;
  const mean = wpmSamples.reduce((a, b) => a + b, 0) / wpmSamples.length;
  if (mean === 0) return 100;
  const variance =
    wpmSamples.reduce((sum, w) => sum + Math.pow(w - mean, 2), 0) / wpmSamples.length;
  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / mean) * 100;
  return Math.max(0, Math.min(100, 100 - cv));
}

function buildKeyAnalytics(keyEvents: KeyEvent[], totalTyped: number): KeyAnalytics[] {
  const keyMap = new Map<string, { count: number; errors: number; intervals: number[] }>();

  for (let i = 0; i < keyEvents.length; i++) {
    const event = keyEvents[i];
    if (event.key === 'Backspace' || event.key.length > 1) continue;

    const key = event.key.toLowerCase();
    const existing = keyMap.get(key) || { count: 0, errors: 0, intervals: [] };
    existing.count++;
    if (!event.correct) existing.errors++;

    if (i > 0) {
      const prev = keyEvents[i - 1];
      if (prev.key !== 'Backspace') {
        existing.intervals.push(event.timestamp - prev.timestamp);
      }
    }
    keyMap.set(key, existing);
  }

  return Array.from(keyMap.entries())
    .map(([key, data]) => ({
      key,
      count: data.count,
      errors: data.errors,
      avgIntervalMs:
        data.intervals.length > 0
          ? Math.round(data.intervals.reduce((a, b) => a + b, 0) / data.intervals.length)
          : 0,
      usagePercent: totalTyped > 0 ? Math.round((data.count / totalTyped) * 10000) / 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

function generateInsights(params: {
  text: string;
  typedText: string;
  keyEvents: KeyEvent[];
  durationMs: number;
  wpm: number;
  accuracy: number;
  backspaceCount: number;
  wpmSamples: number[];
  keyAnalytics: KeyAnalytics[];
}): TypingInsight[] {
  const insights: TypingInsight[] = [];
  let id = 0;

  const punctuationErrors = countPunctuationErrors(params.text, params.typedText);
  if (punctuationErrors > 2) {
    insights.push({
      id: String(++id),
      category: 'punctuation',
      message: 'You struggle with punctuation. Focus on commas, periods, and special characters.',
      severity: 'warning',
    });
  }

  if (params.durationMs > 30000 && params.wpmSamples.length >= 6) {
    const firstHalf = params.wpmSamples.slice(0, Math.floor(params.wpmSamples.length / 2));
    const secondHalf = params.wpmSamples.slice(Math.floor(params.wpmSamples.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    if (firstAvg > 0 && secondAvg < firstAvg * 0.85) {
      insights.push({
        id: String(++id),
        category: 'speed',
        message: `You frequently slow down after ${Math.round(params.durationMs / 2000)} seconds. Try pacing yourself evenly.`,
        severity: 'info',
      });
    }
  }

  const ingMistakes = countPatternMistakes(params.text, params.typedText, 'ing');
  if (ingMistakes > 1) {
    insights.push({
      id: String(++id),
      category: 'pattern',
      message: 'You mistype words ending with "ing". Practice common -ing word endings.',
      severity: 'warning',
    });
  }

  if (params.backspaceCount > params.keyEvents.length * 0.15) {
    insights.push({
      id: String(++id),
      category: 'accuracy',
      message: 'High backspace frequency detected. Slow down slightly to reduce corrections.',
      severity: 'info',
    });
  }

  const slowKeys = params.keyAnalytics.filter((k) => k.avgIntervalMs > 300 && k.count > 5);
  if (slowKeys.length > 0) {
    insights.push({
      id: String(++id),
      category: 'rhythm',
      message: `Key hesitation on "${slowKeys[0].key.toUpperCase()}". Drill exercises targeting this key.`,
      severity: 'info',
    });
  }

  if (params.accuracy >= 98) {
    insights.push({
      id: String(++id),
      category: 'accuracy',
      message: 'Excellent accuracy! You are typing with precision.',
      severity: 'success',
    });
  }

  if (params.wpm >= 80) {
    insights.push({
      id: String(++id),
      category: 'speed',
      message: 'Great speed! Focus on maintaining accuracy at this pace.',
      severity: 'success',
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: '1',
      category: 'speed',
      message: 'Keep practicing regularly to improve your typing skills.',
      severity: 'info',
    });
  }

  return insights;
}

function countPunctuationErrors(text: string, typed: string): number {
  const punctuation = /[.,!?;:'"()\[\]{}@#$%^&*\-_+=<>/\\|`~]/g;
  let errors = 0;
  const minLen = Math.min(text.length, typed.length);
  for (let i = 0; i < minLen; i++) {
    if (punctuation.test(text[i]) && text[i] !== typed[i]) errors++;
  }
  return errors;
}

function countPatternMistakes(text: string, typed: string, pattern: string): number {
  const regex = new RegExp(`\\w+${pattern}\\b`, 'gi');
  const matches = text.match(regex) || [];
  let mistakes = 0;
  for (const word of matches) {
    const idx = text.indexOf(word);
    const typedWord = typed.substring(idx, idx + word.length);
    if (typedWord && typedWord.toLowerCase() !== word.toLowerCase()) mistakes++;
  }
  return mistakes;
}

export function buildReplayFrames(
  keyEvents: KeyEvent[],
  text: string,
  startedAt: number,
  completedAt: number,
): { timestamp: number; typedText: string; wpm: number; errors: number }[] {
  const frames: { timestamp: number; typedText: string; wpm: number; errors: number }[] = [];
  const interval = 500;
  let charIndex = 0;
  let errors = 0;

  for (let t = startedAt; t <= completedAt; t += interval) {
    while (charIndex < keyEvents.length && keyEvents[charIndex].timestamp <= t) {
      if (keyEvents[charIndex].key !== 'Backspace') {
        if (!keyEvents[charIndex].correct) errors++;
      }
      charIndex++;
    }

    const typedChars = keyEvents
      .slice(0, charIndex)
      .filter((e) => e.key !== 'Backspace')
      .map((e) => (e.correct ? e.key : e.expected || ''))
      .join('');

    const elapsed = (t - startedAt) / 60000;
    const correctCount = typedChars.split('').filter((c, i) => c === text[i]).length;
    const wpm = elapsed > 0 ? (correctCount / 5) / elapsed : 0;

    frames.push({
      timestamp: t - startedAt,
      typedText: typedChars,
      wpm: Math.round(wpm * 100) / 100,
      errors,
    });
  }

  return frames;
}

export function calculateXpEarned(
  wpm: number,
  accuracy: number,
  isStreakDay: boolean,
): { xp: number; coins: number } {
  let xp = 25;
  if (accuracy >= 95) xp += 15;
  if (accuracy >= 98) xp += 10;
  if (wpm >= 60) xp += 10;
  if (wpm >= 80) xp += 15;
  if (wpm >= 100) xp += 25;
  if (isStreakDay) xp += 10;

  const coins = 5 + Math.floor(wpm / 20);
  return { xp, coins };
}
