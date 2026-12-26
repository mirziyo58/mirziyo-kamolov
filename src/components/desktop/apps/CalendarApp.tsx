import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

const EVENTS_KEY = 'mirziyo_os_calendar_events';

const WEEKDAYS = {
  uz: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
};

const COPY = {
  uz: { addPlaceholder: 'Eslatma qo‘shish...', add: 'Qo‘shish', empty: 'Bu kunga eslatma yo‘q.' },
  en: { addPlaceholder: 'Add reminder...', add: 'Add', empty: 'No reminders for this day.' },
  ru: { addPlaceholder: 'Добавить напоминание...', add: 'Добавить', empty: 'На этот день заметок нет.' },
};

export default function CalendarApp() {
  const { language } = useLanguage();
  const c = COPY[language];
  const today = new Date();

  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  );
  const [input, setInput] = useState('');
  const [events, setEvents] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(EVENTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch {
      // Ignore quota errors
    }
  }, [events]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = cursor.toLocaleDateString(
    language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ',
    { month: 'long', year: 'numeric' }
  );

  const dayEvents = events[selectedKey] || [];

  const addEvent = () => {
    const clean = input.trim();
    if (!clean) return;
    setEvents((prev) => ({
      ...prev,
      [selectedKey]: [...(prev[selectedKey] || []), clean],
    }));
    setInput('');
  };

  const removeEvent = (idx: number) => {
    setEvents((prev) => ({
      ...prev,
      [selectedKey]: (prev[selectedKey] || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="grid h-full grid-cols-1 gap-4 p-4 sm:grid-cols-[1.2fr_1fr]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)]">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <h2 className="font-display text-sm font-bold capitalize text-[var(--text-primary)]">{monthLabel}</h2>
          <button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--surface-border)]">
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] text-[var(--text-muted)]">
          {WEEKDAYS[language].map((d) => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const selected = key === selectedKey;
            const hasEvents = (events[key] || []).length > 0;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                className={`relative flex h-9 cursor-pointer items-center justify-center rounded-lg font-mono text-xs transition-colors ${
                  selected
                    ? 'neon-button font-bold text-white'
                    : 'text-[var(--text-primary)] hover:bg-white/10'
                }`}
              >
                {day}
                {hasEvents && !selected && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--accent-secondary)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 dark:bg-white/[0.03]">
        <p className="font-mono text-xs font-bold text-[var(--accent-secondary)]">{selectedKey}</p>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addEvent(); }}
            placeholder={c.addPlaceholder}
            className="min-w-0 flex-1 rounded-xl border border-[var(--surface-border)] bg-transparent px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
          />
          <button type="button" onClick={addEvent} className="neon-button flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white" aria-label={c.add}>
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto">
          {dayEvents.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">{c.empty}</p>
          ) : (
            dayEvents.map((ev, i) => (
              <div key={i} className="flex items-center justify-between gap-2 rounded-xl border border-[var(--surface-border)] bg-white/[0.03] px-3 py-2 text-xs text-[var(--text-primary)]">
                <span className="min-w-0 break-words">{ev}</span>
                <button type="button" onClick={() => removeEvent(i)} className="shrink-0 cursor-pointer text-rose-400" aria-label="Delete">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
