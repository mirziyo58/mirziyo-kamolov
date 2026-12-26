import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SkipForward } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

interface BootScreenProps {
  onComplete: () => void;
}

const TOTAL_DURATION_MS = 3500;
const REDUCED_DURATION_MS = 900;

export function BootScreen({ onComplete }: BootScreenProps) {
  const { t } = useLanguage();
  const prefersReduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);
  const [typedLines, setTypedLines] = useState<string[]>(['', '', '']);
  const [showLogo, setShowLogo] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const finishedRef = useRef(false);

  const lines = useMemo(() => t.boot.lines, [t.boot.lines]);

  const finishBoot = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsExiting(true);
    const exitDelay = prefersReduced ? 120 : 420;
    window.setTimeout(onComplete, exitDelay);
  };

  useEffect(() => {
    if (prefersReduced) {
      setTypedLines([...lines]);
      setProgress(100);
      setShowLogo(true);
      const timer = window.setTimeout(finishBoot, REDUCED_DURATION_MS);
      return () => window.clearTimeout(timer);
    }

    const startTime = performance.now();
    let rafId = 0;

    // Schedule character typing across the first 70% of the boot timeline
    const typingWindowMs = TOTAL_DURATION_MS * 0.68;
    const perLineMs = typingWindowMs / lines.length;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = now - startTime;
      const rawPct = Math.min(1, elapsed / TOTAL_DURATION_MS);
      // Slight easing so progress feels responsive
      const easedPct = 1 - Math.pow(1 - rawPct, 1.35);
      const pct = Math.round(easedPct * 100);
      setProgress(pct);

      const nextLines = lines.map((line, idx) => {
        const lineStart = idx * perLineMs;
        if (elapsed <= lineStart) return '';
        const lineProgress = Math.min(1, (elapsed - lineStart) / (perLineMs * 0.85));
        const charCount = Math.floor(lineProgress * line.length);
        return line.slice(0, charCount);
      });
      setTypedLines(nextLines);

      if (elapsed >= TOTAL_DURATION_MS * 0.62) {
        setShowLogo(true);
      }

      if (elapsed < TOTAL_DURATION_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setTypedLines([...lines]);
        setProgress(100);
        setShowLogo(true);
        window.setTimeout(finishBoot, 220);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [lines, prefersReduced]);

  const activeLineIndex = typedLines.findIndex((txt, i) => txt.length < lines[i].length);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t.boot.brand}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1, scale: isExiting && !prefersReduced ? 1.03 : 1 }}
      transition={{ duration: prefersReduced ? 0.12 : 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080B14] px-6 text-[#F1F5FF]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(45% 40% at 50% 45%, rgba(118, 103, 255, 0.22) 0%, rgba(32, 200, 229, 0.08) 45%, transparent 75%)',
        }}
      />

      <div className="relative z-10 w-full max-w-lg">
        {/* Glowing Brand Reveal */}
        <div className="mb-10 flex h-16 items-center justify-center">
          <motion.div
            initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9, y: 8 }}
            animate={
              showLogo
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.9, y: 8 }
            }
            transition={{ duration: prefersReduced ? 0.1 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-display neon-logo-glow select-none text-4xl font-bold tracking-[0.18em] sm:text-5xl"
          >
            <span className="bg-gradient-to-r from-[#7667FF] via-[#9E95FF] to-[#20C8E5] bg-clip-text text-transparent">
              {t.boot.brand}
            </span>
          </motion.div>
        </div>

        {/* Terminal Lines */}
        <div className="rounded-2xl border border-white/10 bg-[#0C1222]/80 p-5 font-mono text-sm shadow-2xl backdrop-blur-md sm:p-6">
          <div className="space-y-2.5">
            {lines.map((fullLine, idx) => {
              const visibleText = typedLines[idx];
              const isStarted = visibleText.length > 0 || idx === 0;
              const isCurrent = activeLineIndex === idx;
              const isDone = visibleText.length === fullLine.length;

              return (
                <div
                  key={idx}
                  className={`flex min-h-[1.5rem] items-center gap-2.5 transition-opacity duration-200 ${
                    isStarted ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={isDone ? 'text-[#20C8E5]' : 'text-[#7667FF]'}
                  >
                    {isDone ? '✓' : '›'}
                  </span>
                  <span className={isDone ? 'text-[#E2E8F8]' : 'text-[#A3B0CC]'}>
                    {visibleText}
                    {isCurrent && !prefersReduced && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[#20C8E5] align-baseline animate-pulse"
                      />
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Neon Progress Bar */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs text-[#8D9BB8]">
              <span>{t.boot.progressLabel}</span>
              <span className="font-mono font-medium tabular-nums text-[#20C8E5]">
                {progress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t.boot.progressLabel}
              className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
            >
              <div
                className="neon-progress-bar h-full rounded-full transition-[width] duration-75 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Skip Button */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={finishBoot}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-white/12 bg-white/5 px-5 py-2 text-xs font-medium text-[#C5D0E6] transition-colors duration-150 hover:border-[#20C8E5]/50 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5]"
          >
            <span>{t.boot.skip}</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
