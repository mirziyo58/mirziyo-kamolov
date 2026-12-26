import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Box, Home, Monitor } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';

const COPY = {
  uz: {
    code: '404',
    title: 'Sahifa topilmadi',
    desc: 'Siz qidirayotgan manzil Mirziyo OS tizimida mavjud emas yoki ko‘chirilgan.',
    home: 'Bosh sahifa',
    room: '3D xona',
    desktop: 'Ish stoli',
  },
  en: {
    code: '404',
    title: 'Page not found',
    desc: 'The route you requested does not exist inside Mirziyo OS or has been moved.',
    home: 'Home',
    room: '3D Room',
    desktop: 'Desktop',
  },
  ru: {
    code: '404',
    title: 'Страница не найдена',
    desc: 'Запрошенный адрес не существует в Mirziyo OS или был перемещён.',
    home: 'Главная',
    room: '3D-комната',
    desktop: 'Рабочий стол',
  },
};

export default function NotFoundPage() {
  const { language } = useLanguage();
  const { shouldAnimate } = useSettings();
  const c = COPY[language];

  return (
    <main className="relative z-10 flex min-h-svh items-center justify-center px-4 pt-20 pb-12">
      <motion.section
        initial={shouldAnimate ? { opacity: 0, y: 16, scale: 0.98 } : { opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: shouldAnimate ? 0.35 : 0.01, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel w-full max-w-md rounded-3xl px-6 py-10 text-center sm:px-10"
      >
        <p className="font-mono text-6xl font-bold tracking-tight sm:text-7xl">
          <span className="neon-gradient-text">{c.code}</span>
        </p>
        <h1 className="font-display mt-3 text-2xl font-bold text-[var(--text-primary)]">
          {c.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          {c.desc}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            to="/"
            className="neon-button inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{c.home}</span>
          </Link>
          <Link
            to="/room"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <Box className="h-4 w-4" aria-hidden="true" />
            <span>{c.room}</span>
          </Link>
          <Link
            to="/desktop"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <Monitor className="h-4 w-4" aria-hidden="true" />
            <span>{c.desktop}</span>
          </Link>
        </div>
      </motion.section>
    </main>
  );
}
