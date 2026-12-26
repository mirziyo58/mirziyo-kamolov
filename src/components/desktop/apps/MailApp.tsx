import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useSettings } from '../../../contexts/SettingsContext';
import { playOsSound } from '../../../utils/sound';
import { submitMessage } from '../../../services/dataService';
import { isSupabaseConfigured } from '../../../lib/supabase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN_KEY = 'mirziyo_os_mail_cooldown';
const COOLDOWN_MS = 30_000;

const EXTRA_COPY = {
  uz: {
    supabaseReady: 'Xabarlar Supabase bazasiga xavfsiz yuboriladi.',
    localNotice: 'Supabase ulanmaguncha xabarlar shu brauzerda sinov rejimida saqlanadi.',
    sending: 'Yuborilmoqda...',
    cooldownErr: (sec: number) => `Iltimos, qayta yuborishdan oldin ${sec} soniya kuting.`,
    submitErr: 'Xabar yuborishda xatolik yuz berdi. Qaytadan urinib ko‘ring.',
  },
  en: {
    supabaseReady: 'Messages are sent securely to Supabase.',
    localNotice: 'Until Supabase is connected, messages are saved locally in preview mode.',
    sending: 'Sending...',
    cooldownErr: (sec: number) => `Please wait ${sec}s before sending another message.`,
    submitErr: 'Failed to send message. Please try again.',
  },
  ru: {
    supabaseReady: 'Сообщения безопасно отправляются в Supabase.',
    localNotice: 'Пока Supabase не подключён, сообщения сохраняются локально.',
    sending: 'Отправка...',
    cooldownErr: (sec: number) => `Подождите ${sec} сек. перед следующей отправкой.`,
    submitErr: 'Не удалось отправить сообщение. Попробуйте снова.',
  },
};

export default function MailApp() {
  const { t, language } = useLanguage();
  const { shouldAnimate, soundEnabled } = useSettings();
  const content = t.desktop.appsContent.mail;
  const extra = EXTRA_COPY[language];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  // Hidden honeypot trap for automated spam bots
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    // Silently succeed if a bot filled the hidden honeypot field
    if (honeypot.trim().length > 0) {
      setSent(true);
      return;
    }

    const nextErrors: { name?: string; email?: string; message?: string } = {};
    if (name.trim().length < 2) nextErrors.name = content.errName;
    if (!EMAIL_RE.test(email.trim())) nextErrors.email = content.errEmail;
    if (message.trim().length < 5) nextErrors.message = content.errMessage;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    // Cooldown rate limiting to curb rapid spam submissions
    try {
      const lastSent = Number(localStorage.getItem(COOLDOWN_KEY) || '0');
      const remainingMs = COOLDOWN_MS - (Date.now() - lastSent);
      if (remainingMs > 0) {
        setSubmitError(extra.cooldownErr(Math.ceil(remainingMs / 1000)));
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitMessage({ name, email, body: message });
      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }
      setSent(true);
      playOsSound('notify', soundEnabled);
    } catch {
      setSubmitError(extra.submitErr);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex h-full min-h-[300px] flex-col items-center justify-center overflow-hidden p-8 text-center">
        <motion.div
          initial={shouldAnimate ? { x: 0, y: 0, scale: 1, opacity: 1 } : { opacity: 1 }}
          animate={
            shouldAnimate
              ? { x: [0, 120, 0], y: [0, -90, 0], scale: [1, 0.75, 1], opacity: [1, 0, 1] }
              : { opacity: 1 }
          }
          transition={{ duration: shouldAnimate ? 0.95 : 0.01, ease: [0.16, 1, 0.3, 1] }}
          className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/18 text-[var(--accent-secondary)]"
        >
          <Send className="h-8 w-8 -rotate-12" aria-hidden="true" />
        </motion.div>

        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          {content.sentTitle}
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
          {content.sentDesc}
        </p>

        <button
          type="button"
          onClick={() => {
            setName('');
            setEmail('');
            setMessage('');
            setHoneypot('');
            setSubmitError('');
            setSent(false);
          }}
          className="neon-button mt-7 inline-flex min-h-[42px] cursor-pointer items-center rounded-xl px-6 text-xs font-semibold text-white"
        >
          {content.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          {content.title}
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          {isSupabaseConfigured ? extra.supabaseReady : extra.localNotice}
        </p>
      </div>

      {/* Honeypot field hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="mail-website">Website</label>
        <input
          id="mail-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mail-name" className="block text-xs font-medium text-[var(--text-primary)]">
          {content.nameLabel}
        </label>
        <input
          id="mail-name"
          type="text"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={content.namePlaceholder}
          className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
        />
        {errors.name && <p className="text-xs text-rose-400">{errors.name}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mail-email" className="block text-xs font-medium text-[var(--text-primary)]">
          {content.emailLabel}
        </label>
        <input
          id="mail-email"
          type="email"
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={content.emailPlaceholder}
          className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
        />
        {errors.email && <p className="text-xs text-rose-400">{errors.email}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="mail-message" className="block text-xs font-medium text-[var(--text-primary)]">
          {content.messageLabel}
        </label>
        <textarea
          id="mail-message"
          rows={4}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={content.messagePlaceholder}
          className="w-full resize-none rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
        />
        {errors.message && <p className="text-xs text-rose-400">{errors.message}</p>}
      </div>

      {submitError && (
        <p role="alert" className="text-xs font-medium text-rose-400">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="neon-button inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl px-6 text-sm font-semibold text-white disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? extra.sending : content.send}</span>
      </button>
    </form>
  );
}
