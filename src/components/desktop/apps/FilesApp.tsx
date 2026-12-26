import { useEffect, useState } from 'react';
import { ChevronRight, FileText, Folder, FolderPlus, Home, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

interface VirtualFile {
  id: string;
  name: string;
  kind: 'folder' | 'text' | 'image';
  parentId: string | null;
  content?: string;
}

const STORAGE_KEY = 'mirziyo_os_virtual_files';

const DEFAULT_FILES: VirtualFile[] = [
  { id: 'docs', name: 'Hujjatlar', kind: 'folder', parentId: null },
  { id: 'pics', name: 'Rasmlar', kind: 'folder', parentId: null },
  { id: 'downloads', name: 'Yuklanmalar', kind: 'folder', parentId: null },
  { id: 'projects', name: 'Loyihalar', kind: 'folder', parentId: null },
  {
    id: 'readme',
    name: 'README.txt',
    kind: 'text',
    parentId: null,
    content: 'Mirziyo OS Fayl boshqaruvchisiga xush kelibsiz!\nBu yerda papka va matnli fayllar yaratishingiz mumkin.',
  },
  {
    id: 'profile-pic',
    name: 'mirziyo-photo.png',
    kind: 'image',
    parentId: 'pics',
    content: '/assets/aistudio/_____-______________________4de0ea5d.png',
  },
  {
    id: 'todo-txt',
    name: 'rejalar.txt',
    kind: 'text',
    parentId: 'docs',
    content: '1. React va TypeScriptni chuqurroq o‘rganish\n2. Portfolio loyihalarini boyitish\n3. Yangi bot yaratish',
  },
];

const COPY = {
  uz: { home: 'Asosiy', newFolder: 'Papka', newFile: 'Fayl', empty: 'Bu papka bo‘sh.', promptFolder: 'Papka nomi', promptFile: 'Fayl nomi', save: 'Saqlash', close: 'Yopish' },
  en: { home: 'Home', newFolder: 'Folder', newFile: 'File', empty: 'This folder is empty.', promptFolder: 'Folder name', promptFile: 'File name', save: 'Save', close: 'Close' },
  ru: { home: 'Главная', newFolder: 'Папка', newFile: 'Файл', empty: 'Эта папка пуста.', promptFolder: 'Имя папки', promptFile: 'Имя файла', save: 'Сохранить', close: 'Закрыть' },
};

export default function FilesApp() {
  const { language } = useLanguage();
  const c = COPY[language];

  const [files, setFiles] = useState<VirtualFile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_FILES;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FILES;
    } catch {
      return DEFAULT_FILES;
    }
  });
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [preview, setPreview] = useState<VirtualFile | null>(null);
  const [creating, setCreating] = useState<'folder' | 'text' | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch {
      // Ignore quota errors
    }
  }, [files]);

  const items = files.filter((f) => f.parentId === currentFolder);
  const activeFolderObj = files.find((f) => f.id === currentFolder);

  const handleCreate = () => {
    const clean = newName.trim();
    if (!clean || !creating) return;
    setFiles((prev) => [
      ...prev,
      {
        id: `vf-${Date.now()}`,
        name: creating === 'text' && !clean.includes('.') ? `${clean}.txt` : clean,
        kind: creating,
        parentId: currentFolder,
        content: creating === 'text' ? '' : undefined,
      },
    ]);
    setNewName('');
    setCreating(null);
  };

  const removeItem = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id && f.parentId !== id));
    if (preview?.id === id) setPreview(null);
  };

  return (
    <div className="flex h-full min-h-[340px] flex-col p-4 sm:p-5">
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--surface-border)] pb-3">
        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => { setCurrentFolder(null); setPreview(null); }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 font-semibold text-[var(--text-primary)] hover:bg-white/10"
          >
            <Home className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>{c.home}</span>
          </button>
          {activeFolderObj && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span className="font-semibold text-[var(--accent-secondary)]">{activeFolderObj.name}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setCreating('folder'); setNewName(''); }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] bg-slate-900/5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <FolderPlus className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>{c.newFolder}</span>
          </button>
          <button
            type="button"
            onClick={() => { setCreating('text'); setNewName(''); }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] bg-slate-900/5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <span>{c.newFile}</span>
          </button>
        </div>
      </div>

      {creating && (
        <div className="mb-3 flex items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={creating === 'folder' ? c.promptFolder : c.promptFile}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
            className="flex-1 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
          />
          <button type="button" onClick={handleCreate} className="neon-button cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white">
            {c.save}
          </button>
        </div>
      )}

      {preview ? (
        <div className="flex flex-1 flex-col gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-4 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold text-[var(--text-primary)]">{preview.name}</span>
            <button type="button" onClick={() => setPreview(null)} className="cursor-pointer rounded-lg border border-[var(--surface-border)] px-3 py-1 text-xs">
              {c.close}
            </button>
          </div>
          {preview.kind === 'image' && preview.content ? (
            <img src={preview.content} alt={preview.name} className="mx-auto max-h-64 rounded-xl object-contain" />
          ) : (
            <textarea
              value={preview.content || ''}
              onChange={(e) => {
                const val = e.target.value;
                setPreview({ ...preview, content: val });
                setFiles((prev) => prev.map((f) => (f.id === preview.id ? { ...f, content: val } : f)));
              }}
              className="min-h-[180px] flex-1 resize-none rounded-xl border border-[var(--surface-border)] bg-transparent p-3 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none"
            />
          )}
        </div>
      ) : items.length === 0 ? (
        <p className="py-12 text-center text-xs text-[var(--text-muted)]">{c.empty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.kind === 'folder') setCurrentFolder(item.id);
                else setPreview(item);
              }}
              className="group relative flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 text-center transition-colors hover:border-[var(--accent-secondary)]/55 dark:bg-white/[0.03]"
            >
              {item.kind === 'folder' ? (
                <Folder className="h-9 w-9 text-amber-400" aria-hidden="true" />
              ) : item.kind === 'image' ? (
                <ImageIcon className="h-9 w-9 text-[#20C8E5]" aria-hidden="true" />
              ) : (
                <FileText className="h-9 w-9 text-[#7667FF]" aria-hidden="true" />
              )}
              <span className="w-full truncate text-xs font-medium text-[var(--text-primary)]">{item.name}</span>
              <button
                type="button"
                aria-label="Delete"
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item.id);
                }}
                className="absolute top-1.5 right-1.5 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-rose-500/15 text-rose-400 group-hover:flex"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
