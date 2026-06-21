'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/layout/navbar';
import { TypingEngine } from '@/components/typing/typing-engine';
import { KeyboardHeatmap } from '@/components/typing/keyboard-heatmap';
import { useTypingStore } from '@/stores/typing-store';
import { useAuthStore } from '@/stores/auth-store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  TEST_MODES, TIME_DURATIONS, WORD_COUNTS, PROGRAMMING_LANGUAGES,
} from '@typeverse/shared';
import { generateTestWords } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import type { TestMode } from '@typeverse/shared';

export default function TestPage() {
  const { user } = useAuthStore();
  const {
    mode, duration, wordCount, programmingLanguage, customText,
    setMode, setDuration, setWordCount, setProgrammingLanguage,
    setCustomText, setTestText, resetTest,
  } = useTypingStore();
  const [ready, setReady] = useState(false);

  const { data: heatmapData } = useQuery({
    queryKey: ['heatmap'],
    queryFn: () => api.get<{ key: string; count: number; errors: number; usagePercent: number }[]>('/analytics/heatmap'),
    enabled: !!user,
  });

  const loadTestText = async () => {
    resetTest();
    let text = '';

    switch (mode) {
      case 'time':
      case 'words':
        text = generateTestWords(mode === 'words' ? wordCount : 50);
        break;
      case 'quote': {
        const quote = await api.get<{ text: string }>('/quotes/random', false);
        text = quote.text;
        break;
      }
      case 'custom':
        text = customText || 'Type your custom text above and click Start.';
        break;
      case 'programming': {
        const snippet = await api.get<{ code: string }>(`/snippets/${programmingLanguage}/random`, false);
        text = snippet?.code || 'console.log("Hello World");';
        break;
      }
    }

    setTestText(text);
    setReady(true);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">Typing Test</h1>

        <div className="flex flex-wrap gap-2 mb-6">
          {TEST_MODES.map((m) => (
            <Button
              key={m.value}
              variant={mode === m.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => { setMode(m.value); setReady(false); }}
            >
              {m.label}
            </Button>
          ))}
        </div>

        {mode === 'time' && (
          <div className="flex gap-2 mb-4">
            {TIME_DURATIONS.map((d) => (
              <Button key={d} variant={duration === d ? 'default' : 'outline'} size="sm"
                onClick={() => { setDuration(d); setReady(false); }}>
                {d}s
              </Button>
            ))}
          </div>
        )}

        {mode === 'words' && (
          <div className="flex gap-2 mb-4">
            {WORD_COUNTS.map((w) => (
              <Button key={w} variant={wordCount === w ? 'default' : 'outline'} size="sm"
                onClick={() => { setWordCount(w); setReady(false); }}>
                {w} words
              </Button>
            ))}
          </div>
        )}

        {mode === 'programming' && (
          <div className="flex flex-wrap gap-2 mb-4">
            {PROGRAMMING_LANGUAGES.map((l) => (
              <Button key={l.value} variant={programmingLanguage === l.value ? 'default' : 'outline'} size="sm"
                onClick={() => { setProgrammingLanguage(l.value); setReady(false); }}>
                {l.label}
              </Button>
            ))}
          </div>
        )}

        {mode === 'custom' && (
          <div className="mb-4">
            <Input
              placeholder="Enter your custom text..."
              value={customText}
              onChange={(e) => { setCustomText(e.target.value); setReady(false); }}
              className="mb-2"
            />
          </div>
        )}

        {!ready ? (
          <Button onClick={loadTestText} size="lg" className="mb-8">Start Test</Button>
        ) : (
          <TypingEngine />
        )}

        {user && heatmapData && heatmapData.length > 0 && (
          <Card className="mt-12 p-6">
            <h2 className="text-xl font-semibold mb-4">Your Keyboard Heatmap</h2>
            <KeyboardHeatmap data={heatmapData} />
          </Card>
        )}
      </div>
    </div>
  );
}
