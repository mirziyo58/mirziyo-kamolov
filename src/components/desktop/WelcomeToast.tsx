import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useSettings } from '../../contexts/SettingsContext';

interface WelcomeToastProps {
  onClose: () => void;
}

export function WelcomeToast({ onClose }: WelcomeToastProps) {
  const { t } = useLanguage();
  const { shouldAnimate } = useSettings();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={shouldAnimate ? { opacity: 0, x: 30, y: 10 } : { opacity: 1, x: 0, y: 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={shouldAnimate ? { opacity: 0, x: 24 } : { opacity: 0 }}
      transition={{ duration: shouldAnimate ? 0.28 : 0.01, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel fixed right-3 bottom-16 z-40 flex w-[min(290px,calc(100vw-24px))] items-start gap-3 rounded-2xl p-3.5 shadow-2xl sm:right-4"
    >
      <div
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/18 text-[var(--accent-secondary)]"
      >
        <Sparkles className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
          {t.desktop.welcomeTitle}
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          {t.desktop.welcomeMessage}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label={t.desktop.close}
        className="flex h-7 w-7 cursor-pointer shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-slate-900/8 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
