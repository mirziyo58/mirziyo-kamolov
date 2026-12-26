import { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Mail, MapPin, Phone, Send } from 'lucide-react';
import { CartoonAvatar } from '../../CartoonAvatar';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { useData } from '../../../contexts/DataContext';
import { GROWTH_TIMELINE, SERVICES_DATA, SKILLS_DATA } from '../../../data/skills';
import { PHOTO_URL, PROFILE_INFO } from '../../../config/profile';
import { sanitizeUrl } from '../../../utils/url';

const LABELS = {
  uz: {
    exp: 'Yillik tajriba',
    projects: 'Loyihalar',
    bots: 'Botlar',
    servicesTitle: 'Xizmatlarim',
    contactTitle: 'Bog‘lanish',
    openSite: 'Barcha loyihalar',
  },
  en: {
    exp: 'Years experience',
    projects: 'Projects',
    bots: 'Bots',
    servicesTitle: 'Services',
    contactTitle: 'Contact',
    openSite: 'Full portfolio',
  },
  ru: {
    exp: 'Лет опыта',
    projects: 'Проектов',
    bots: 'Ботов',
    servicesTitle: 'Услуги',
    contactTitle: 'Контакты',
    openSite: 'Полное портфолио',
  },
};

export default function AboutApp() {
  const { t, language } = useLanguage();
  const { shouldAnimate } = useSettings();
  const { siteSettings } = useData();
  const content = t.desktop.appsContent.about;
  const labels = LABELS[language];
  const fullPhotoSrc = sanitizeUrl(siteSettings.photoUrl || PHOTO_URL);
  const [portraitFailed, setPortraitFailed] = useState(false);

  return (
    <div className="space-y-7 p-5 sm:p-6">
      {/* Intro Section */}
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        <div className="shrink-0">
          <CartoonAvatar
            alt={t.home.avatarAlt}
            photoUrl={fullPhotoSrc}
            sizeClass="w-32 sm:w-36"
          />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {PROFILE_INFO.fullNameWithPatronymic}
          </h2>
          <p className="mt-1 font-mono text-xs font-medium text-[var(--accent-secondary)]">
            Frontend Developer &amp; Telegram Bot Creator
          </p>
          <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)] sm:justify-start">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{PROFILE_INFO.location[language]}</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {content.intro}
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        {[
          { value: PROFILE_INFO.stats.experience, label: labels.exp, color: '#20C8E5' },
          { value: PROFILE_INFO.stats.projects, label: labels.projects, color: '#7667FF' },
          { value: PROFILE_INFO.stats.bots, label: labels.bots, color: '#10B981' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 text-center dark:bg-white/[0.03]"
          >
            <p className="font-display text-2xl font-bold tabular-nums" style={{ color: stat.color }}>
              {stat.value}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Full Crisp Portrait Card */}
      {fullPhotoSrc && !portraitFailed && (
        <motion.div
          initial={shouldAnimate ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldAnimate ? 0.35 : 0.01, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[#080B14] shadow-xl shadow-[#7667FF]/10"
        >
          <img
            src={fullPhotoSrc}
            alt={PROFILE_INFO.fullName}
            referrerPolicy="no-referrer"
            onError={() => setPortraitFailed(true)}
            className="mx-auto block aspect-square w-full max-w-[420px] object-cover object-top"
          />
        </motion.div>
      )}

      {/* Contact Links */}
      <section aria-labelledby="about-contact-heading" className="space-y-3">
        <h3
          id="about-contact-heading"
          className="font-display text-base font-semibold text-[var(--text-primary)]"
        >
          {labels.contactTitle}
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={`mailto:${PROFILE_INFO.email}`}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/[0.03]"
          >
            <Mail className="h-4 w-4 shrink-0 text-[#20C8E5]" aria-hidden="true" />
            <span className="truncate">{PROFILE_INFO.email}</span>
          </a>
          <a
            href={PROFILE_INFO.phoneHref}
            className="flex items-center gap-2.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/[0.03]"
          >
            <Phone className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
            <span>{PROFILE_INFO.phone}</span>
          </a>
          <a
            href={PROFILE_INFO.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/[0.03]"
          >
            <Send className="h-4 w-4 shrink-0 text-[#7667FF]" aria-hidden="true" />
            <span className="truncate">{PROFILE_INFO.telegramHandle}</span>
          </a>
          <a
            href={PROFILE_INFO.portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/[0.03]"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-[#20C8E5]" aria-hidden="true" />
            <span className="truncate">{labels.openSite}</span>
          </a>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="about-services-heading" className="space-y-3">
        <h3
          id="about-services-heading"
          className="font-display text-base font-semibold text-[var(--text-primary)]"
        >
          {labels.servicesTitle}
        </h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SERVICES_DATA.map((service, idx) => (
            <div
              key={service.id}
              className="rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 dark:bg-white/[0.03]"
            >
              <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)]">
                {String(idx + 1).padStart(2, '0')}
              </p>
              <h4 className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]">
                {service.title[language]}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {service.description[language]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Animated Skill Cards */}
      <section aria-labelledby="about-skills-heading" className="space-y-3">
        <h3
          id="about-skills-heading"
          className="font-display text-base font-semibold text-[var(--text-primary)]"
        >
          {content.skillsTitle}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SKILLS_DATA.map((skill, idx) => (
            <motion.article
              key={skill.id}
              initial={shouldAnimate ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldAnimate ? 0.3 : 0.01,
                delay: shouldAnimate ? idx * 0.06 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={shouldAnimate ? { y: -2 } : undefined}
              className="rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-4 dark:bg-white/[0.03]"
            >
              <h4
                className="font-display text-base font-bold"
                style={{ color: skill.accent }}
              >
                {skill.name}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {skill.description[language]}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Growth & Experience Timeline */}
      <section aria-labelledby="about-timeline-heading" className="space-y-3">
        <h3
          id="about-timeline-heading"
          className="font-display text-base font-semibold text-[var(--text-primary)]"
        >
          {content.timelineTitle}
        </h3>
        <ol className="relative space-y-4 border-l border-[var(--surface-border)] pl-5">
          {GROWTH_TIMELINE.map((item, idx) => (
            <motion.li
              key={item.id}
              initial={shouldAnimate ? { opacity: 0, x: -8 } : { opacity: 1, x: 0 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: shouldAnimate ? 0.28 : 0.01,
                delay: shouldAnimate ? idx * 0.08 : 0,
              }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full bg-[var(--accent-secondary)] ring-4 ring-[var(--surface-canvas)]"
              />
              <p className="font-mono text-[10px] font-semibold text-[var(--accent-secondary)]">
                {item.period}
              </p>
              <h4 className="mt-0.5 font-display text-sm font-semibold text-[var(--text-primary)]">
                {item.title[language]}
              </h4>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.note[language]}
              </p>
              {item.tags && item.tags.length > 0 && (
                <p className="mt-1.5 font-mono text-[10px] text-[var(--text-muted)]">
                  {item.tags.map((tag) => `#${tag}`).join('  ')}
                </p>
              )}
            </motion.li>
          ))}
        </ol>
      </section>
    </div>
  );
}
