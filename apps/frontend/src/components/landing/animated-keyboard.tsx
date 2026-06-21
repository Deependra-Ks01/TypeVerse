'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const DEMO_TEXT = 'Level up your typing skills with TypeVerse';

export function AnimatedKeyboard() {
  const [typedIndex, setTypedIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTypedIndex((prev) => (prev >= DEMO_TEXT.length ? 0 : prev + 1));
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const currentChar = DEMO_TEXT[typedIndex]?.toLowerCase() || '';

  const keys = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ];

  return (
    <div className="relative">
      <div className="glass rounded-2xl p-6 shadow-2xl">
        <p className="font-mono text-sm mb-4 text-center text-muted-foreground h-6">
          {DEMO_TEXT.split('').map((char, i) => (
            <span
              key={i}
              className={
                i < typedIndex ? 'text-success' : i === typedIndex ? 'text-primary' : ''
              }
            >
              {char}
            </span>
          ))}
        </p>
        <div className="flex flex-col items-center gap-2">
          {keys.map((row, ri) => (
            <div key={ri} className="flex gap-1.5">
              {row.map((key) => (
                <motion.div
                  key={key}
                  animate={{
                    scale: key.toLowerCase() === currentChar ? 1.15 : 1,
                    backgroundColor:
                      key.toLowerCase() === currentChar
                        ? 'rgba(99, 102, 241, 0.5)'
                        : 'rgba(255, 255, 255, 0.05)',
                  }}
                  transition={{ duration: 0.1 }}
                  className="w-10 h-10 rounded-lg border border-border/30 flex items-center justify-center text-xs font-mono"
                >
                  {key}
                </motion.div>
              ))}
            </div>
          ))}
          <motion.div
            animate={{
              scale: currentChar === ' ' ? 1.05 : 1,
              backgroundColor:
                currentChar === ' '
                  ? 'rgba(99, 102, 241, 0.5)'
                  : 'rgba(255, 255, 255, 0.05)',
            }}
            className="w-64 h-10 rounded-lg border border-border/30 mt-1"
          />
        </div>
      </div>
      <div className="absolute -inset-4 bg-primary/5 rounded-3xl blur-3xl -z-10 animate-pulse-glow" />
    </div>
  );
}
