import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { TOTAL_STARS, useSecrets } from '../../contexts/SecretsContext';
import { useLanguage } from '../../contexts/LanguageContext';

const COPY = {
  uz: {
    foundToast: (n: number) => `Yashirin yulduz topildi (${n}/${TOTAL_STARS})`,
    title: 'Maxfiy oyna ochildi!',
    desc: 'Siz Mirziyo OS tizimidagi barcha 5 ta yashirin yulduzni topdingiz. Qiziquvchanligingiz uchun rahmat!',
    reset: 'Yulduzlarni qayta yashirish',
    close: 'Yopish',
  },
  en: {
    foundToast: (n: number) => `Hidden star found (${n}/${TOTAL_STARS})`,
    title: 'Secret window unlocked!',
    desc: 'You discovered all 5 hidden stars inside Mirziyo OS. Thanks for exploring!',
    reset: 'Hide stars again',
    close: 'Close',
  },
  ru: {
    foundToast: (n: number) => `Найдена скрытая звезда (${n}/${TOTAL_STARS})`,
    title: 'Секретное окно открыто!',
    desc: 'Вы нашли все 5 скрытых звёзд в Mirziyo OS. Спасибо за внимание к деталям!',
    reset: 'Спрятать звёзды снова',
    close: 'Закрыть',
  },
};

export function SecretWindowModal() {
  const { language } = useLanguage();
  const { secretModalOpen, setSecretModalOpen, resetStars, toastCount } = useSecrets();
  const copy = COPY[language];

  return (
    <>
      <AnimatePresence>
        {toastCount !== null && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-panel fixed top-20 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-2xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-2xl"
          >
            <Star className="h-3.5 w-3.5 fill-[#20C8E5] text-[#20C8E5]" aria-hidden="true" />
            <span>{copy.foundToast(toastCount)}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {secretModalOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="secret-modal-title"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel relative w-full max-w-md rounded-3xl p-7 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSecretModalOpen(false)}
                aria-label={copy.close}
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7667FF] to-[#20C8E5] text-white shadow-lg shadow-[#7667FF]/40">
                <Sparkles className="h-8 w-8" aria-hidden="true" />
              </div>

              <h2
                id="secret-modal-title"
                className="font-display mt-5 text-2xl font-bold text-[var(--text-primary)]"
              >
                {copy.title}
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {copy.desc}
              </p>

              <div className="mt-4 flex justify-center gap-2 text-[#20C8E5]">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-current" aria-hidden="true" />
                ))}
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSecretModalOpen(false)}
                  className="neon-button inline-flex min-h-[42px] cursor-pointer items-center rounded-xl px-6 text-xs font-semibold text-white"
                >
                  {copy.close}
                </button>
                <button
                  type="button"
                  onClick={resetStars}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--surface-border)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.reset}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
