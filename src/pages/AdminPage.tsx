import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Check,
  Edit3,
  Folder,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  deleteMessage,
  fetchMessages,
  markMessageRead,
  removeBot,
  removeProject,
  saveSiteSettings,
  upsertBot,
  upsertProject,
  type ContactMessage,
} from '../services/dataService';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CartoonAvatar } from '../components/CartoonAvatar';
import { isValidHttpUrl, sanitizeUrl } from '../utils/url';
import type { ProjectItem } from '../data/projects';
import type { BotItem } from '../data/bots';

type AdminTab = 'profile' | 'projects' | 'bots' | 'messages';

const COPY = {
  uz: {
    title: 'Admin Panel',
    subtitle: 'Mirziyo OS kontenti, profil rasmi va xabarlarini boshqarish',
    backHome: 'Bosh sahifa',
    loginTitle: 'Admin kirish',
    loginDesc: 'Ro‘yxatdan o‘tish yopiq. Faqat bitta admin akkaunti kira oladi.',
    email: 'Email',
    password: 'Parol',
    signIn: 'Kirish',
    signOut: 'Chiqish',
    signingIn: 'Tekshirilmoqda...',
    authError: 'Email yoki parol noto‘g‘ri, yoki admin ruxsati yo‘q.',
    notConfiguredTitle: 'Supabase hali ulanmagan',
    notConfiguredDesc:
      'Haqiqiy admin kirish va ma‘lumotlar bazasi uchun .env faylida VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY qiymatlarini kiriting va supabase/schema.sql skriptini ishga tushiring.',
    localPreviewBtn: 'Brauzerda sinov ko‘rinishini ochish (lokal)',
    localPreviewBadge: 'Lokal sinov rejimi (ma‘lumotlar faqat shu brauzerda saqlanadi)',
    tabs: {
      profile: 'Profil va logotip',
      projects: 'Loyihalar',
      bots: 'Botlar',
      messages: 'Xabarlar',
    },
    profile: {
      photoLabel: 'Profil rasmi URL manzili',
      photoHint:
        'Faqat https:// yoki http:// havola kiriting. Bo‘sh yoki xato bo‘lsa, multfilm avatar ko‘rsatiladi.',
      invalidPhoto: 'To‘g‘ri http:// yoki https:// rasm havolasini kiriting.',
      removePhoto: 'Rasmni o‘chirish',
      logoLabel: 'Sayt logotip matni',
      save: 'Saqlash',
      saved: 'Saqlandi!',
      previewLabel: 'Jonli ko‘rinish',
    },
    projects: {
      add: 'Loyiha qo‘shish',
      edit: 'Tahrirlash',
      remove: 'O‘chirish',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      titleUz: 'Nomi (UZ)',
      titleEn: 'Nomi (EN)',
      titleRu: 'Nomi (RU)',
      shortUz: 'Qisqa tavsif (UZ)',
      fullUz: 'To‘liq tavsif (UZ)',
      category: 'Kategoriya',
      imageUrl: 'Rasm URL',
      techs: 'Texnologiyalar (vergul bilan)',
      liveUrl: 'Demo URL',
      repoUrl: 'GitHub URL',
      sample: 'Namuna sifatida belgilash',
      empty: 'Hozircha loyihalar yo‘q.',
    },
    bots: {
      add: 'Bot qo‘shish',
      edit: 'Tahrirlash',
      remove: 'O‘chirish',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      nameUz: 'Bot nomi (UZ)',
      nameEn: 'Bot nomi (EN)',
      nameRu: 'Bot nomi (RU)',
      handle: 'Username (@bot)',
      url: 'Havola (https://t.me/...)',
      descUz: 'Tavsif (UZ)',
      sample: 'Namuna sifatida belgilash',
      empty: 'Hozircha botlar yo‘q.',
    },
    messages: {
      empty: 'Hozircha xabarlar yo‘q.',
      markRead: 'O‘qilgan',
      markUnread: 'O‘qilmagan',
      remove: 'O‘chirish',
      refresh: 'Yangilash',
    },
    saveError: 'Amalni bajarishda xatolik yuz berdi.',
  },
  en: {
    title: 'Admin Panel',
    subtitle: 'Manage Mirziyo OS content, profile photo, and contact messages',
    backHome: 'Home',
    loginTitle: 'Admin Sign In',
    loginDesc: 'Public signup is disabled. Only the single admin account can access this panel.',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signOut: 'Sign out',
    signingIn: 'Checking...',
    authError: 'Invalid credentials or missing admin permission.',
    notConfiguredTitle: 'Supabase is not configured yet',
    notConfiguredDesc:
      'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and run supabase/schema.sql to enable real admin auth and database storage.',
    localPreviewBtn: 'Open browser-only local preview',
    localPreviewBadge: 'Local preview mode (saved in this browser only)',
    tabs: {
      profile: 'Profile & Logo',
      projects: 'Projects',
      bots: 'Bots',
      messages: 'Messages',
    },
    profile: {
      photoLabel: 'Profile photo URL',
      photoHint:
        'Use an https:// or http:// URL. Falls back to the cartoon avatar when empty or broken.',
      invalidPhoto: 'Enter a valid http:// or https:// image URL.',
      removePhoto: 'Remove photo',
      logoLabel: 'Brand logo text',
      save: 'Save changes',
      saved: 'Saved!',
      previewLabel: 'Live preview',
    },
    projects: {
      add: 'Add project',
      edit: 'Edit',
      remove: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      titleUz: 'Title (UZ)',
      titleEn: 'Title (EN)',
      titleRu: 'Title (RU)',
      shortUz: 'Short description (UZ)',
      fullUz: 'Full description (UZ)',
      category: 'Category',
      imageUrl: 'Image URL',
      techs: 'Technologies (comma-separated)',
      liveUrl: 'Live URL',
      repoUrl: 'Repository URL',
      sample: 'Mark as sample',
      empty: 'No projects yet.',
    },
    bots: {
      add: 'Add bot',
      edit: 'Edit',
      remove: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      nameUz: 'Bot name (UZ)',
      nameEn: 'Bot name (EN)',
      nameRu: 'Bot name (RU)',
      handle: 'Username (@bot)',
      url: 'Link (https://t.me/...)',
      descUz: 'Description (UZ)',
      sample: 'Mark as sample',
      empty: 'No bots yet.',
    },
    messages: {
      empty: 'No messages yet.',
      markRead: 'Mark read',
      markUnread: 'Mark unread',
      remove: 'Delete',
      refresh: 'Refresh',
    },
    saveError: 'Action failed. Please try again.',
  },
  ru: {
    title: 'Админ-панель',
    subtitle: 'Управление контентом, фото профиля и сообщениями Mirziyo OS',
    backHome: 'Главная',
    loginTitle: 'Вход администратора',
    loginDesc: 'Регистрация закрыта. Доступ только для одного администратора.',
    email: 'Email',
    password: 'Пароль',
    signIn: 'Войти',
    signOut: 'Выйти',
    signingIn: 'Проверка...',
    authError: 'Неверный email/пароль или нет прав администратора.',
    notConfiguredTitle: 'Supabase ещё не подключён',
    notConfiguredDesc:
      'Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env и выполните supabase/schema.sql для реальной авторизации и базы данных.',
    localPreviewBtn: 'Открыть локальный предпросмотр в браузере',
    localPreviewBadge: 'Локальный режим (данные сохраняются только в этом браузере)',
    tabs: {
      profile: 'Профиль и логотип',
      projects: 'Проекты',
      bots: 'Боты',
      messages: 'Сообщения',
    },
    profile: {
      photoLabel: 'URL фото профиля',
      photoHint:
        'Используйте ссылку https:// или http://. Если пусто или ошибка — покажется мультяшный аватар.',
      invalidPhoto: 'Введите корректную ссылку http:// или https://.',
      removePhoto: 'Удалить фото',
      logoLabel: 'Текст логотипа',
      save: 'Сохранить',
      saved: 'Сохранено!',
      previewLabel: 'Предпросмотр',
    },
    projects: {
      add: 'Добавить проект',
      edit: 'Изменить',
      remove: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      titleUz: 'Название (UZ)',
      titleEn: 'Название (EN)',
      titleRu: 'Название (RU)',
      shortUz: 'Краткое описание (UZ)',
      fullUz: 'Полное описание (UZ)',
      category: 'Категория',
      imageUrl: 'URL изображения',
      techs: 'Технологии (через запятую)',
      liveUrl: 'Live URL',
      repoUrl: 'GitHub URL',
      sample: 'Пометить как образец',
      empty: 'Пока нет проектов.',
    },
    bots: {
      add: 'Добавить бота',
      edit: 'Изменить',
      remove: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      nameUz: 'Имя бота (UZ)',
      nameEn: 'Имя бота (EN)',
      nameRu: 'Имя бота (RU)',
      handle: 'Username (@bot)',
      url: 'Ссылка (https://t.me/...)',
      descUz: 'Описание (UZ)',
      sample: 'Пометить как образец',
      empty: 'Пока нет ботов.',
    },
    messages: {
      empty: 'Пока нет сообщений.',
      markRead: 'Прочитано',
      markUnread: 'Не прочитано',
      remove: 'Удалить',
      refresh: 'Обновить',
    },
    saveError: 'Не удалось выполнить действие.',
  },
};

function createEmptyProject(): ProjectItem {
  return {
    id: `proj-${Date.now()}`,
    category: 'web',
    isSample: false,
    image: '',
    title: { uz: '', en: '', ru: '' },
    shortDesc: { uz: '', en: '', ru: '' },
    fullDesc: { uz: '', en: '', ru: '' },
    technologies: [],
    liveUrl: '',
    repoUrl: '',
  };
}

function createEmptyBot(): BotItem {
  return {
    id: `bot-${Date.now()}`,
    handle: '@',
    isSample: false,
    url: 'https://t.me/',
    name: { uz: '', en: '', ru: '' },
    description: { uz: '', en: '', ru: '' },
    messages: [
      { sender: 'user', text: { uz: '/start', en: '/start', ru: '/start' } },
      {
        sender: 'bot',
        text: {
          uz: 'Salom! Qanday yordam bera olaman?',
          en: 'Hello! How can I help you?',
          ru: 'Привет! Чем я могу помочь?',
        },
      },
    ],
  };
}

export default function AdminPage() {
  const { language } = useLanguage();
  const { projects, bots, siteSettings, refreshData } = useData();
  const c = COPY[language];

  const [authenticated, setAuthenticated] = useState(false);
  const [localPreview, setLocalPreview] = useState(false);
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('profile');
  const [bannerError, setBannerError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Profile & logo form
  const [photoInput, setPhotoInput] = useState(siteSettings.photoUrl);
  const [logoInput, setLogoInput] = useState(siteSettings.brandLogo);

  // Project editor state
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [techsInput, setTechsInput] = useState('');

  // Bot editor state
  const [editingBot, setEditingBot] = useState<BotItem | null>(null);

  // Messages state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    setPhotoInput(siteSettings.photoUrl);
    setLogoInput(siteSettings.brandLogo);
  }, [siteSettings]);

  const checkAdminSession = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setCheckingSession(false);
      return;
    }
    setCheckingSession(true);
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setAuthenticated(false);
        return;
      }
      const { data: isAdmin } = await supabase.rpc('is_admin');
      setAuthenticated(Boolean(isAdmin));
    } catch {
      setAuthenticated(false);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    void checkAdminSession();
  }, [checkAdminSession]);

  const loadMessages = useCallback(async () => {
    setMessagesLoading(true);
    setBannerError('');
    try {
      const list = await fetchMessages();
      setMessages(list);
    } catch {
      setBannerError(c.saveError);
    } finally {
      setMessagesLoading(false);
    }
  }, [c.saveError]);

  const isUnlocked = authenticated || (!isSupabaseConfigured && localPreview);

  useEffect(() => {
    if (isUnlocked && tab === 'messages') {
      void loadMessages();
    }
  }, [isUnlocked, tab, loadMessages]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !isSupabaseConfigured) return;
    setAuthLoading(true);
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(c.authError);
        return;
      }
      const { data: isAdmin } = await supabase.rpc('is_admin');
      if (!isAdmin) {
        await supabase.auth.signOut();
        setAuthError(c.authError);
        return;
      }
      setAuthenticated(true);
      setPassword('');
    } catch {
      setAuthError(c.authError);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setAuthenticated(false);
    setLocalPreview(false);
    setMessages([]);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBannerError('');
    setSavedNotice(false);

    const trimmedPhoto = photoInput.trim();
    if (trimmedPhoto && !isValidHttpUrl(trimmedPhoto) && !trimmedPhoto.startsWith('/')) {
      setBannerError(c.profile.invalidPhoto);
      return;
    }

    try {
      await saveSiteSettings({
        photoUrl: sanitizeUrl(trimmedPhoto),
        brandLogo: logoInput.trim() || 'Mirziyo OS',
      });
      await refreshData();
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoInput('');
    setBannerError('');
    try {
      await saveSiteSettings({
        photoUrl: '',
        brandLogo: logoInput.trim() || 'Mirziyo OS',
      });
      await refreshData();
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } catch {
      setBannerError(c.saveError);
    }
  };

  const startEditProject = (proj: ProjectItem) => {
    setEditingProject({ ...proj, title: { ...proj.title }, shortDesc: { ...proj.shortDesc }, fullDesc: { ...proj.fullDesc } });
    setTechsInput(proj.technologies.join(', '));
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.uz.trim()) return;
    setBannerError('');
    try {
      await upsertProject({
        ...editingProject,
        image: sanitizeUrl(editingProject.image),
        liveUrl: sanitizeUrl(editingProject.liveUrl, '#'),
        repoUrl: sanitizeUrl(editingProject.repoUrl, '#'),
        technologies: techsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      await refreshData();
      setEditingProject(null);
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setBannerError('');
    try {
      await removeProject(id);
      await refreshData();
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleSaveBot = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBot || !editingBot.name.uz.trim()) return;
    setBannerError('');
    try {
      await upsertBot({
        ...editingBot,
        url: sanitizeUrl(editingBot.url, 'https://t.me/'),
      });
      await refreshData();
      setEditingBot(null);
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleDeleteBot = async (id: string) => {
    setBannerError('');
    try {
      await removeBot(id);
      await refreshData();
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    setBannerError('');
    try {
      await markMessageRead(msg.id, !msg.isRead);
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, isRead: !item.isRead } : item))
      );
    } catch {
      setBannerError(c.saveError);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    setBannerError('');
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setBannerError(c.saveError);
    }
  };

  if (checkingSession) {
    return (
      <main className="relative z-10 flex min-h-svh items-center justify-center px-4 pt-20">
        <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-[var(--text-secondary)]">
          {c.signingIn}
        </div>
      </main>
    );
  }

  if (!isUnlocked) {
    return (
      <main className="relative z-10 flex min-h-svh items-center justify-center px-4 pt-20 pb-12">
        <section className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9">
          <div className="flex items-center justify-between gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/20 text-[var(--accent-secondary)]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.backHome}</span>
            </Link>
          </div>

          <h1 className="font-display mt-5 text-2xl font-bold text-[var(--text-primary)]">
            {c.loginTitle}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {c.loginDesc}
          </p>

          {!isSupabaseConfigured ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-[var(--text-primary)]">
                <div className="mb-1.5 flex items-center gap-2 font-semibold text-amber-400">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{c.notConfiguredTitle}</span>
                </div>
                <p className="text-[var(--text-secondary)]">{c.notConfiguredDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setLocalPreview(true)}
                className="neon-button w-full min-h-[44px] cursor-pointer rounded-xl px-4 text-sm font-semibold text-white"
              >
                {c.localPreviewBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-email" className="block text-xs font-medium text-[var(--text-primary)]">
                  {c.email}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-password" className="block text-xs font-medium text-[var(--text-primary)]">
                  {c.password}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="neon-button w-full min-h-[44px] cursor-pointer rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-60"
              >
                {authLoading ? c.signingIn : c.signIn}
              </button>
            </form>
          )}
        </section>
      </main>
    );
  }

  const inputCls =
    'w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5';

  return (
    <main className="relative z-10 mx-auto min-h-svh w-full max-w-5xl px-4 pt-20 pb-14 sm:px-6">
      {/* Header */}
      <div className="glass-panel mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            <span className="neon-gradient-text">{c.title}</span>
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">{c.subtitle}</p>
          {!isSupabaseConfigured && localPreview && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-400">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{c.localPreviewBadge}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/desktop"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.signOut}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <nav className="mb-5 flex flex-wrap gap-2" aria-label={c.title}>
        {(
          [
            { id: 'profile', label: c.tabs.profile, Icon: ImageIcon },
            { id: 'projects', label: c.tabs.projects, Icon: Folder },
            { id: 'bots', label: c.tabs.bots, Icon: Bot },
            { id: 'messages', label: c.tabs.messages, Icon: Mail },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setBannerError('');
              }}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
                active
                  ? 'neon-button text-white'
                  : 'glass-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {bannerError && (
        <div
          role="alert"
          className="mb-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-400"
        >
          {bannerError}
        </div>
      )}

      {/* PROFILE & LOGO TAB */}
      {tab === 'profile' && (
        <section className="glass-panel grid grid-cols-1 gap-6 rounded-3xl p-6 md:grid-cols-[1fr_220px]">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-photo-url" className="block text-xs font-semibold text-[var(--text-primary)]">
                {c.profile.photoLabel}
              </label>
              <input
                id="admin-photo-url"
                type="url"
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className={inputCls}
              />
              <p className="text-[11px] text-[var(--text-muted)]">{c.profile.photoHint}</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-brand-logo" className="block text-xs font-semibold text-[var(--text-primary)]">
                {c.profile.logoLabel}
              </label>
              <input
                id="admin-brand-logo"
                type="text"
                maxLength={32}
                value={logoInput}
                onChange={(e) => setLogoInput(e.target.value)}
                placeholder="Mirziyo OS"
                className={inputCls}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="neon-button inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{c.profile.save}</span>
              </button>

              {photoInput && (
                <button
                  type="button"
                  onClick={() => void handleRemovePhoto()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.profile.removePhoto}</span>
                </button>
              )}

              {savedNotice && (
                <span className="text-xs font-semibold text-[var(--accent-secondary)]">
                  {c.profile.saved}
                </span>
              )}
            </div>
          </form>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-5 text-center dark:bg-white/[0.03]">
            <p className="mb-3 text-[11px] font-medium text-[var(--text-muted)]">
              {c.profile.previewLabel}
            </p>
            <CartoonAvatar alt="Preview" photoUrl={photoInput} sizeClass="w-28" />
            <p className="font-display mt-3 text-sm font-bold">
              <span className="neon-gradient-text">{logoInput.trim() || 'Mirziyo OS'}</span>
            </p>
          </div>
        </section>
      )}

      {/* PROJECTS TAB */}
      {tab === 'projects' && (
        <section className="glass-panel space-y-5 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {c.tabs.projects} ({projects.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingProject(createEmptyProject());
                setTechsInput('React, TypeScript, Tailwind CSS');
              }}
              className="neon-button inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{c.projects.add}</span>
            </button>
          </div>

          {editingProject && (
            <form
              onSubmit={handleSaveProject}
              className="space-y-3 rounded-2xl border border-[var(--accent-secondary)]/35 bg-slate-900/5 p-4 dark:bg-white/[0.03]"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={editingProject.title.uz}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      title: { ...editingProject.title, uz: e.target.value },
                    })
                  }
                  placeholder={c.projects.titleUz}
                  className={inputCls}
                />
                <input
                  value={editingProject.title.en}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      title: { ...editingProject.title, en: e.target.value },
                    })
                  }
                  placeholder={c.projects.titleEn}
                  className={inputCls}
                />
                <input
                  value={editingProject.title.ru}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      title: { ...editingProject.title, ru: e.target.value },
                    })
                  }
                  placeholder={c.projects.titleRu}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={editingProject.category}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      category: e.target.value as ProjectItem['category'],
                    })
                  }
                  className={inputCls}
                >
                  <option value="web">Web</option>
                  <option value="ui">UI</option>
                  <option value="tools">Tools</option>
                </select>
                <input
                  value={editingProject.image}
                  onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                  placeholder={c.projects.imageUrl}
                  className={inputCls}
                />
              </div>

              <input
                value={editingProject.shortDesc.uz}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    shortDesc: { ...editingProject.shortDesc, uz: e.target.value },
                  })
                }
                placeholder={c.projects.shortUz}
                className={inputCls}
              />

              <textarea
                rows={2}
                value={editingProject.fullDesc.uz}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    fullDesc: { ...editingProject.fullDesc, uz: e.target.value },
                  })
                }
                placeholder={c.projects.fullUz}
                className={inputCls}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  value={techsInput}
                  onChange={(e) => setTechsInput(e.target.value)}
                  placeholder={c.projects.techs}
                  className={inputCls}
                />
                <input
                  value={editingProject.liveUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                  placeholder={c.projects.liveUrl}
                  className={inputCls}
                />
                <input
                  value={editingProject.repoUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, repoUrl: e.target.value })}
                  placeholder={c.projects.repoUrl}
                  className={inputCls}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={editingProject.isSample}
                  onChange={(e) => setEditingProject({ ...editingProject, isSample: e.target.checked })}
                />
                <span>{c.projects.sample}</span>
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="neon-button inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.projects.save}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-4 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.projects.cancel}</span>
                </button>
              </div>
            </form>
          )}

          {projects.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">{c.projects.empty}</p>
          ) : (
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 dark:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                      {proj.title[language]}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {proj.category.toUpperCase()} · {proj.technologies.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditProject(proj)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.projects.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProject(proj.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* BOTS TAB */}
      {tab === 'bots' && (
        <section className="glass-panel space-y-5 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {c.tabs.bots} ({bots.length})
            </h2>
            <button
              type="button"
              onClick={() => setEditingBot(createEmptyBot())}
              className="neon-button inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{c.bots.add}</span>
            </button>
          </div>

          {editingBot && (
            <form
              onSubmit={handleSaveBot}
              className="space-y-3 rounded-2xl border border-[var(--accent-secondary)]/35 bg-slate-900/5 p-4 dark:bg-white/[0.03]"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={editingBot.name.uz}
                  onChange={(e) =>
                    setEditingBot({ ...editingBot, name: { ...editingBot.name, uz: e.target.value } })
                  }
                  placeholder={c.bots.nameUz}
                  className={inputCls}
                />
                <input
                  value={editingBot.name.en}
                  onChange={(e) =>
                    setEditingBot({ ...editingBot, name: { ...editingBot.name, en: e.target.value } })
                  }
                  placeholder={c.bots.nameEn}
                  className={inputCls}
                />
                <input
                  value={editingBot.name.ru}
                  onChange={(e) =>
                    setEditingBot({ ...editingBot, name: { ...editingBot.name, ru: e.target.value } })
                  }
                  placeholder={c.bots.nameRu}
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  required
                  value={editingBot.handle}
                  onChange={(e) => setEditingBot({ ...editingBot, handle: e.target.value })}
                  placeholder={c.bots.handle}
                  className={inputCls}
                />
                <input
                  required
                  value={editingBot.url}
                  onChange={(e) => setEditingBot({ ...editingBot, url: e.target.value })}
                  placeholder={c.bots.url}
                  className={inputCls}
                />
              </div>

              <input
                value={editingBot.description.uz}
                onChange={(e) =>
                  setEditingBot({
                    ...editingBot,
                    description: { ...editingBot.description, uz: e.target.value },
                  })
                }
                placeholder={c.bots.descUz}
                className={inputCls}
              />

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={editingBot.isSample}
                  onChange={(e) => setEditingBot({ ...editingBot, isSample: e.target.checked })}
                />
                <span>{c.bots.sample}</span>
              </label>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="neon-button inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.bots.save}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBot(null)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--surface-border)] px-4 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.bots.cancel}</span>
                </button>
              </div>
            </form>
          )}

          {bots.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">{c.bots.empty}</p>
          ) : (
            <div className="space-y-2.5">
              {bots.map((bot) => (
                <div
                  key={bot.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 dark:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                      {bot.name[language]}
                    </p>
                    <p className="truncate font-mono text-xs text-[var(--text-muted)]">
                      {bot.handle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingBot({ ...bot, name: { ...bot.name }, description: { ...bot.description } })}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] px-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.bots.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBot(bot.id)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MESSAGES TAB */}
      {tab === 'messages' && (
        <section className="glass-panel space-y-4 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {c.tabs.messages} ({messages.length})
            </h2>
            <button
              type="button"
              onClick={() => void loadMessages()}
              className="inline-flex min-h-[36px] cursor-pointer items-center rounded-xl border border-[var(--surface-border)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55"
            >
              {c.messages.refresh}
            </button>
          </div>

          {messagesLoading ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">{c.signingIn}</p>
          ) : messages.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">{c.messages.empty}</p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className={`rounded-2xl border p-4 ${
                    msg.isRead
                      ? 'border-[var(--surface-border)] bg-slate-900/5 opacity-80 dark:bg-white/[0.02]'
                      : 'border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/[0.06]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {msg.name}
                      </p>
                      <p className="font-mono text-xs text-[var(--accent-secondary)]">{msg.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleMessageRead(msg)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--surface-border)] px-2.5 text-[11px] font-medium text-[var(--text-primary)]"
                      >
                        {msg.isRead ? (
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <MailOpen className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                        )}
                        <span>{msg.isRead ? c.messages.markUnread : c.messages.markRead}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMessage(msg.id)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 text-rose-400 hover:bg-rose-500/20"
                        aria-label={c.messages.remove}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                    {msg.body}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-[var(--text-muted)]">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
