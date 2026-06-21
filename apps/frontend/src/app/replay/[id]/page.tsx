'use client';

import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { redirect, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface ReplayFrame {
  timestamp: number;
  typedText: string;
  wpm: number;
  errors: number;
}

export default function ReplayPage() {
  const { user, loading } = useAuthStore();
  const params = useParams();
  const id = params.id as string;
  const [playing, setPlaying] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);

  const { data: replay } = useQuery({
    queryKey: ['replay', id],
    queryFn: () => api.get<{
      text: string;
      frames: ReplayFrame[];
      metrics: { wpm: number; accuracy: number };
    }>(`/replay/${id}`),
    enabled: !!user && !!id,
  });

  useEffect(() => {
    if (!playing || !replay?.frames) return;
    const interval = setInterval(() => {
      setFrameIndex((prev) => {
        if (prev >= replay.frames.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [playing, replay?.frames]);

  if (!loading && !user) redirect('/login');

  const currentFrame = replay?.frames?.[frameIndex];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">Typing Replay</h1>

        {replay && (
          <>
            <div className="flex gap-4 mb-6">
              <Card className="p-4 flex-1 text-center">
                <p className="text-xs text-muted-foreground">WPM</p>
                <p className="text-2xl font-bold text-primary">{replay.metrics.wpm}</p>
              </Card>
              <Card className="p-4 flex-1 text-center">
                <p className="text-xs text-muted-foreground">Accuracy</p>
                <p className="text-2xl font-bold text-success">{replay.metrics.accuracy}%</p>
              </Card>
              <Card className="p-4 flex-1 text-center">
                <p className="text-xs text-muted-foreground">Live WPM</p>
                <p className="text-2xl font-bold">{currentFrame?.wpm || 0}</p>
              </Card>
            </div>

            <Card className="p-6 mb-6 font-mono text-lg min-h-[100px]">
              {replay.text.split('').map((char, i) => (
                <span
                  key={i}
                  className={
                    i < (currentFrame?.typedText.length || 0)
                      ? currentFrame!.typedText[i] === char
                        ? 'text-success'
                        : 'text-destructive'
                      : 'text-muted-foreground'
                  }
                >
                  {char}
                </span>
              ))}
            </Card>

            <div className="flex items-center gap-4 mb-6">
              <Button size="icon" onClick={() => setPlaying(!playing)}>
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button size="icon" variant="outline" onClick={() => { setFrameIndex(0); setPlaying(false); }}>
                <RotateCcw className="h-4 w-4" />
              </Button>
              <input
                type="range"
                min={0}
                max={(replay.frames?.length || 1) - 1}
                value={frameIndex}
                onChange={(e) => setFrameIndex(Number(e.target.value))}
                className="flex-1"
              />
            </div>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Speed Graph</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={replay.frames}>
                  <XAxis dataKey="timestamp" tickFormatter={(v) => `${(v / 1000).toFixed(1)}s`} />
                  <YAxis />
                  <Line type="monotone" dataKey="wpm" stroke="var(--primary)" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
