import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CartoonAvatar } from '../components/CartoonAvatar';
import { TypewriterText } from '../components/TypewriterText';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { MagneticButton } from '../components/effects/MagneticButton';
import { HiddenStar } from '../components/effects/HiddenStar';

export function HomePage() {
  const { t } = useLanguage();
  const { siteSettings } = useData();
  const prefersReduced = usePrefersReducedMotion();

  return (
    <main className="relative z-10 flex min-h-svh items-center justify-center px-4 pt-20 pb-10 sm:px-6">
      <HiddenStar id="home-top" className="fixed top-20 right-5 z-20" />
      <HiddenStar id="home-bottom" className="fixed bottom-5 left-5 z-20" />

      <motion.section
        aria-label={t.home.name}
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: prefersReduced ? 0.1 : 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel w-full max-w-xl rounded-3xl px-6 py-10 text-center sm:px-12 sm:py-14"
      >
        {/* Profile Photo or Cartoon Avatar Fallback */}
        <CartoonAvatar alt={t.home.avatarAlt} photoUrl={siteSettings.photoUrl} />

        {/* Owner Name */}
        <h1 className="font-display mt-7 text-[clamp(2rem,4.5vw,3.1rem)] leading-[1.12] font-bold tracking-tight text-balance text-[var(--text-primary)]">
          {t.home.name}
        </h1>

        {/* Typewriter Profession */}
        <p className="mt-3 text-base font-medium text-[var(--accent-secondary)] sm:text-lg">
          <TypewriterText phrases={t.home.roles} />
        </p>

        {/* Motto */}
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          {t.home.motto}
        </p>

        {/* Primary CTA */}
        <div className="mt-9 flex justify-center">
          <MagneticButton>
            <Link
              to="/room"
              className="neon-button inline-flex min-h-[48px] items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl px-8 py-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-secondary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-canvas)] sm:text-base"
            >
              <span>{t.home.enterRoom}</span>
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </Link>
          </MagneticButton>
        </div>
      </motion.section>
    </main>
  );
}
