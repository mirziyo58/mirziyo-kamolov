import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, ExternalLink, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { useData } from '../../../contexts/DataContext';

export default function BotsApp() {
  const { t, language } = useLanguage();
  const { shouldAnimate } = useSettings();
  const { bots } = useData();
  const content = t.desktop.appsContent.bots;

  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);

  const safeIndex = bots.length > 0 ? Math.min(activeIndex, bots.length - 1) : 0;
  const bot = bots[safeIndex];

  useEffect(() => {
    if (!bot) return;
    if (!shouldAnimate) {
      setVisibleCount(bot.messages.length);
      return;
    }

    setVisibleCount(0);
    const timers: number[] = [];
    bot.messages.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setVisibleCount(idx + 1);
      }, 450 + idx * 850);
      timers.push(id);
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [bot, shouldAnimate, replaySeed]);

  if (!bot) {
    return (
      <div className="flex h-full min-h-[240px] items-center justify-center p-6 text-center text-sm text-[var(--text-muted)]">
        {language === 'ru'
          ? 'Боты пока не добавлены.'
          : language === 'en'
            ? 'No bots added yet.'
            : 'Hozircha botlar qo‘shilmagan.'}
      </div>
    );
  }

  const isTyping = shouldAnimate && visibleCount < bot.messages.length;

  return (
    <div className="flex flex-col items-center gap-5 p-5 sm:p-6">
      {/* Bot Selector */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {bots.map((item, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`min-h-[38px] cursor-pointer rounded-xl px-4 text-xs font-semibold transition-colors ${
                active
                  ? 'neon-button text-white'
                  : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
              }`}
            >
              {item.name[language]}
            </button>
          );
        })}
      </div>

      {/* Smartphone Mockup */}
      <div className="w-full max-w-[300px] rounded-[2rem] border-[3px] border-slate-700/80 bg-[#0A0F1F] p-2.5 shadow-2xl">
        {/* Phone speaker notch */}
        <div aria-hidden="true" className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-slate-700/80" />

        <div className="overflow-hidden rounded-[1.45rem] border border-white/10 bg-[#0D1426]">
          {/* Chat Header */}
          <div className="flex items-center gap-2.5 border-b border-white/10 bg-[#121A31] px-3.5 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7667FF]/25 text-[#20C8E5]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {bot.name[language]}
              </p>
              <p className="truncate font-mono text-[10px] text-[#94A3B8]">
                {isTyping ? content.typing : bot.handle}
              </p>
            </div>
          </div>

          {/* Chat Feed */}
          <div className="flex min-h-[220px] flex-col gap-2.5 p-3.5">
            {bot.messages.slice(0, visibleCount).map((msg, idx) => (
              <motion.div
                key={`${bot.id}-${replaySeed}-${idx}`}
                initial={shouldAnimate ? { opacity: 0, y: 8, scale: 0.96 } : { opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: shouldAnimate ? 0.22 : 0.01 }}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'self-end rounded-br-sm bg-[#7667FF] text-white'
                    : 'self-start rounded-bl-sm bg-white/10 text-[#E2E8F8]'
                }`}
              >
                {msg.text[language]}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="max-w-sm text-center text-xs leading-relaxed text-[var(--text-secondary)]">
        {bot.description[language]}
      </p>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={bot.url}
          target="_blank"
          rel="noopener noreferrer"
          className="neon-button inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
        >
          <span>{content.openBot}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={() => setReplaySeed((s) => s + 1)}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{content.replay}</span>
        </button>
      </div>
    </div>
  );
}
