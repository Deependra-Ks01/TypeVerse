import { create } from 'zustand';
import type { TestMode, TimeDuration, WordCount, ProgrammingLanguage, KeyEvent } from '@typeverse/shared';

interface TypingState {
  mode: TestMode;
  duration: TimeDuration;
  wordCount: WordCount;
  programmingLanguage: ProgrammingLanguage;
  customText: string;
  testText: string;
  isActive: boolean;
  isFinished: boolean;
  startedAt: number;
  typedText: string;
  keyEvents: KeyEvent[];
  currentIndex: number;
  errors: number;
  setMode: (mode: TestMode) => void;
  setDuration: (duration: TimeDuration) => void;
  setWordCount: (count: WordCount) => void;
  setProgrammingLanguage: (lang: ProgrammingLanguage) => void;
  setCustomText: (text: string) => void;
  setTestText: (text: string) => void;
  startTest: () => void;
  resetTest: () => void;
  handleKeyPress: (key: string) => void;
  finishTest: () => void;
}

export const useTypingStore = create<TypingState>((set, get) => ({
  mode: 'time',
  duration: 30,
  wordCount: 25,
  programmingLanguage: 'javascript',
  customText: '',
  testText: '',
  isActive: false,
  isFinished: false,
  startedAt: 0,
  typedText: '',
  keyEvents: [],
  currentIndex: 0,
  errors: 0,

  setMode: (mode) => set({ mode }),
  setDuration: (duration) => set({ duration }),
  setWordCount: (wordCount) => set({ wordCount }),
  setProgrammingLanguage: (programmingLanguage) => set({ programmingLanguage }),
  setCustomText: (customText) => set({ customText }),
  setTestText: (testText) => set({ testText }),

  startTest: () =>
    set({
      isActive: true,
      isFinished: false,
      startedAt: Date.now(),
      typedText: '',
      keyEvents: [],
      currentIndex: 0,
      errors: 0,
    }),

  resetTest: () =>
    set({
      isActive: false,
      isFinished: false,
      typedText: '',
      keyEvents: [],
      currentIndex: 0,
      errors: 0,
    }),

  handleKeyPress: (key: string) => {
    const state = get();
    if (!state.isActive || state.isFinished) return;

    const { testText, currentIndex, typedText, keyEvents, startedAt, errors } = state;

    if (key === 'Backspace') {
      if (typedText.length > 0) {
        set({
          typedText: typedText.slice(0, -1),
          currentIndex: Math.max(0, currentIndex - 1),
          keyEvents: [
            ...keyEvents,
            { key: 'Backspace', timestamp: Date.now(), correct: true },
          ],
        });
      }
      return;
    }

    if (key.length !== 1) return;

    const expected = testText[currentIndex];
    const correct = key === expected;
    const newTyped = typedText + key;

    set({
      typedText: newTyped,
      currentIndex: currentIndex + 1,
      errors: correct ? errors : errors + 1,
      keyEvents: [
        ...keyEvents,
        { key, timestamp: Date.now(), correct, expected },
      ],
    });

    if (currentIndex + 1 >= testText.length) {
      get().finishTest();
    }
  },

  finishTest: () => set({ isActive: false, isFinished: true }),
}));

export function calculateLiveWpm(
  typedText: string,
  testText: string,
  startedAt: number,
): { wpm: number; accuracy: number } {
  if (!startedAt) return { wpm: 0, accuracy: 100 };
  const elapsed = (Date.now() - startedAt) / 60000;
  let correct = 0;
  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === testText[i]) correct++;
  }
  const wpm = elapsed > 0 ? (correct / 5) / elapsed : 0;
  const accuracy = typedText.length > 0 ? (correct / typedText.length) * 100 : 100;
  return { wpm: Math.round(wpm), accuracy: Math.round(accuracy * 100) / 100 };
}
