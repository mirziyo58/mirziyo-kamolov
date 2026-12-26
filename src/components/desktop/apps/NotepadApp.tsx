import { useEffect, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

interface NoteItem {
  id: string;
  title: string;
  body: string;
}

const STORAGE_KEY = 'mirziyo_os_notepad_notes';

const COPY = {
  uz: { newNote: 'Yangi qayd', placeholderTitle: 'Sarlavha...', placeholderBody: 'Matn yozing...', words: 'so‘z', chars: 'belgi', download: 'Yuklab olish' },
  en: { newNote: 'New note', placeholderTitle: 'Title...', placeholderBody: 'Start typing...', words: 'words', chars: 'chars', download: 'Download' },
  ru: { newNote: 'Новая заметка', placeholderTitle: 'Заголовок...', placeholderBody: 'Начните писать...', words: 'слов', chars: 'симв.', download: 'Скачать' },
};

export default function NotepadApp() {
  const { language } = useLanguage();
  const c = COPY[language];

  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [{ id: 'n1', title: 'Birinchi qayd', body: 'Mirziyo OS Bloknot tayyor!' }];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [{ id: 'n1', title: 'Note', body: '' }];
    } catch {
      return [{ id: 'n1', title: 'Note', body: '' }];
    }
  });
  const [activeId, setActiveId] = useState<string>(notes[0].id);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore quota errors
    }
  }, [notes]);

  const active = notes.find((n) => n.id === activeId) ?? notes[0];
  const wordCount = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;

  const updateNote = (patch: Partial<NoteItem>) => {
    setNotes((prev) => prev.map((n) => (n.id === active.id ? { ...n, ...patch } : n)));
  };

  const addNote = () => {
    const next = { id: `n-${Date.now()}`, title: c.newNote, body: '' };
    setNotes((prev) => [next, ...prev]);
    setActiveId(next.id);
  };

  const deleteNote = (id: string) => {
    if (notes.length === 1) {
      updateNote({ title: c.newNote, body: '' });
      return;
    }
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    if (activeId === id) setActiveId(next[0].id);
  };

  const downloadTxt = () => {
    const blob = new Blob([active.body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(active.title || 'note').replace(/[^\w\-]+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col sm:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--surface-border)] bg-slate-900/5 p-2.5 sm:w-44 sm:border-r sm:border-b-0 dark:bg-white/[0.02]">
        <button
          type="button"
          onClick={addNote}
          className="neon-button mb-2 flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.newNote}</span>
        </button>
        <div className="flex gap-1.5 overflow-x-auto sm:flex-col sm:overflow-y-auto">
          {notes.map((n) => (
            <div
              key={n.id}
              onClick={() => setActiveId(n.id)}
              className={`flex shrink-0 cursor-pointer items-center justify-between gap-1 rounded-xl px-2.5 py-2 text-xs ${
                n.id === active.id
                  ? 'bg-[var(--accent-primary)]/20 font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-white/5'
              }`}
            >
              <span className="truncate max-w-[110px]">{n.title || c.newNote}</span>
              <button
                type="button"
                aria-label="Delete"
                onClick={(e) => { e.stopPropagation(); deleteNote(n.id); }}
                className="cursor-pointer text-[var(--text-muted)] hover:text-rose-400"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Editor */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-2 flex items-center gap-2">
          <input
            type="text"
            value={active.title}
            onChange={(e) => updateNote({ title: e.target.value })}
            placeholder={c.placeholderTitle}
            className="flex-1 bg-transparent font-display text-base font-bold text-[var(--text-primary)] outline-none"
          />
          <button
            type="button"
            onClick={downloadTxt}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.download}</span>
          </button>
        </div>

        <textarea
          value={active.body}
          onChange={(e) => updateNote({ body: e.target.value })}
          placeholder={c.placeholderBody}
          className="min-h-[200px] flex-1 resize-none rounded-xl border border-[var(--surface-border)] bg-slate-900/5 p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/[0.03]"
        />

        <div className="mt-2 flex gap-4 font-mono text-[10px] text-[var(--text-muted)]">
          <span>{wordCount} {c.words}</span>
          <span>{active.body.length} {c.chars}</span>
        </div>
      </div>
    </div>
  );
}
