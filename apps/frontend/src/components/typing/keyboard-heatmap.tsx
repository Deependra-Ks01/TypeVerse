'use client';

import { KEYBOARD_LAYOUT } from '@typeverse/shared';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface KeyData {
  key: string;
  count: number;
  errors: number;
  usagePercent: number;
  avgIntervalMs?: number;
}

interface KeyboardHeatmapProps {
  data: KeyData[];
  className?: string;
}

export function KeyboardHeatmap({ data, className }: KeyboardHeatmapProps) {
  const [hoveredKey, setHoveredKey] = useState<KeyData | null>(null);
  const keyMap = new Map(data.map((d) => [d.key.toLowerCase(), d]));
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const getIntensity = (key: string) => {
    const k = key.toLowerCase();
    const keyData = keyMap.get(k);
    if (!keyData) return 0;
    return keyData.count / maxCount;
  };

  const getKeyColor = (intensity: number, errors: number) => {
    if (errors > 0 && intensity > 0.3) {
      return `rgba(239, 68, 68, ${0.2 + intensity * 0.6})`;
    }
    return `rgba(99, 102, 241, ${0.1 + intensity * 0.7})`;
  };

  return (
    <div className={cn('relative', className)}>
      {hoveredKey && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-10 glass rounded-lg px-4 py-2 text-sm whitespace-nowrap">
          <strong>{hoveredKey.key.toUpperCase()}</strong>
          <span className="text-muted-foreground ml-2">
            {hoveredKey.usagePercent}% usage · {hoveredKey.errors} errors
          </span>
        </div>
      )}
      <div className="flex flex-col items-center gap-1.5 p-4">
        {KEYBOARD_LAYOUT.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1">
            {row.map((key) => {
              const keyData = keyMap.get(key.toLowerCase());
              const intensity = getIntensity(key);
              const isWide = key === 'Space';
              const isMedium = ['Tab', 'CapsLock', 'Shift', 'Enter', 'Backspace'].includes(key);

              return (
                <div
                  key={key}
                  className={cn(
                    'rounded-md flex items-center justify-center text-xs font-mono transition-all duration-200 border border-border/50',
                    isWide ? 'w-64 h-10' : isMedium ? 'w-16 h-10' : 'w-10 h-10',
                    intensity === 0 && 'bg-secondary/30',
                  )}
                  style={{
                    backgroundColor:
                      intensity > 0
                        ? getKeyColor(intensity, keyData?.errors || 0)
                        : undefined,
                  }}
                  onMouseEnter={() => keyData && setHoveredKey(keyData)}
                  onMouseLeave={() => setHoveredKey(null)}
                >
                  {key === 'Space' ? '' : key.length <= 2 ? key : key.slice(0, 3)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
