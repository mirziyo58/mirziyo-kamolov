import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Play,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {
  GAME_CATEGORIES,
  PLAY_GAMES,
  type GameCategory,
  type PlayGame,
} from '../../../data/playGames';
import {
  getPlayStoreSearchUrl,
  getPlayStoreUrl,
  REAL_PLAY_STORE_ITEMS,
  REAL_STORE_CATEGORIES,
  type RealPlayStoreItem,
  type RealStoreCategory,
} from '../../../data/realPlayStore';
import { useLanguage } from '../../../contexts/LanguageContext';
import { GameRunner } from './GameRunner';

const INSTALLED_KEY = 'mirziyo_os_installed_games';
const SAVED_PLAY_KEY = 'mirziyo_os_saved_play_items';

interface PlayMarketAppProps {
  onOpenInChrome?: (url: string) => void;
  initialTab?: 'real' | 'browser' | 'installed';
}

const COPY = {
  uz: {
    title: 'Play Market',
    subtitle: 'Haqiqiy Google Play ilovalari va 200 ta brauzer o‘yini bir joyda',
    realTab: 'Google Play',
    browserTab: 'Brauzer o‘yinlari (200)',
    installedTab: 'O‘rnatilganlar',
    searchReal: 'O‘yin yoki ilova qidiring (masalan: PUBG, Telegram, Minecraft)...',
    searchBrowser: '200 ta o‘yindan qidirish...',
    searchOnGooglePlay: (q: string) => `Google Play'da "${q}" ni qidirish`,
    openFullPlayStore: 'To‘liq Google Play Marketni ochish',
    installFromGooglePlay: 'Google Play\'dan o‘rnatish',
    openInChrome: 'Chrome\'da ko‘rish',
    saveItem: 'Saqlash',
    savedItem: 'Saqlangan',
    free: 'Bepul',
    paid: 'Pullik',
    packageLabel: 'Paket ID',
    developerLabel: 'Dasturchi',
    downloadsLabel: 'Yuklamalar',
    back: 'Orqaga',
    realHint:
      'Rasmiy Android o‘yin va ilovalar Google Play Store orqali telefoningizga o‘rnatiladi. Brauzer ichida darhol o‘ynash uchun "Brauzer o‘yinlari (200)" bo‘limiga o‘ting.',
    install: 'Yuklab olish',
    installing: 'Yuklanmoqda',
    play: 'O‘ynash',
    remove: 'O‘chirish',
    empty: 'Mos o‘yin yoki ilova topilmadi.',
    noInstalled: 'Hali birorta o‘yin o‘rnatilmagan. Do‘kondan yuklab oling!',
    savedRealHeading: 'Saqlangan Google Play ilovalari',
    browserInstalledHeading: 'O‘rnatilgan brauzer o‘yinlari',
    showing: (n: number) => `${n} ta natija`,
    loadMore: 'Yana ko‘rsatish',
  },
  en: {
    title: 'Play Market',
    subtitle: 'Real Google Play apps plus 200 instant browser games in one store',
    realTab: 'Google Play',
    browserTab: 'Browser Games (200)',
    installedTab: 'Installed',
    searchReal: 'Search any game or app (e.g. PUBG, Telegram, Minecraft)...',
    searchBrowser: 'Search 200 games...',
    searchOnGooglePlay: (q: string) => `Search "${q}" on Google Play`,
    openFullPlayStore: 'Open full Google Play Store',
    installFromGooglePlay: 'Install on Google Play',
    openInChrome: 'Open in Chrome',
    saveItem: 'Save',
    savedItem: 'Saved',
    free: 'Free',
    paid: 'Paid',
    packageLabel: 'Package ID',
    developerLabel: 'Developer',
    downloadsLabel: 'Downloads',
    back: 'Back',
    realHint:
      'Official Android games and apps install safely via Google Play Store on your phone or tablet. Use "Browser Games (200)" to install and play instantly right here.',
    install: 'Install',
    installing: 'Installing',
    play: 'Play',
    remove: 'Remove',
    empty: 'No matching games or apps found.',
    noInstalled: 'No games installed yet. Download one from the store!',
    savedRealHeading: 'Saved Google Play items',
    browserInstalledHeading: 'Installed browser games',
    showing: (n: number) => `${n} items`,
    loadMore: 'Show more',
  },
  ru: {
    title: 'Play Market',
    subtitle: 'Настоящий Google Play и 200 браузерных игр в одном магазине',
    realTab: 'Google Play',
    browserTab: 'Браузерные игры (200)',
    installedTab: 'Установленные',
    searchReal: 'Поиск игр и приложений (например: PUBG, Telegram, Minecraft)...',
    searchBrowser: 'Поиск среди 200 игр...',
    searchOnGooglePlay: (q: string) => `Найти «${q}» в Google Play`,
    openFullPlayStore: 'Открыть весь Google Play',
    installFromGooglePlay: 'Установить из Google Play',
    openInChrome: 'Открыть в Chrome',
    saveItem: 'Сохранить',
    savedItem: 'Сохранено',
    free: 'Бесплатно',
    paid: 'Платно',
    packageLabel: 'ID пакета',
    developerLabel: 'Разработчик',
    downloadsLabel: 'Скачивания',
    back: 'Назад',
    realHint:
      'Официальные Android-приложения и игры устанавливаются через Google Play Store на ваше устройство. Для мгновенной игры прямо в браузере используйте раздел «Браузерные игры (200)».',
    install: 'Скачать',
    installing: 'Загрузка',
    play: 'Играть',
    remove: 'Удалить',
    empty: 'Ничего не найдено.',
    noInstalled: 'Пока нет установленных игр. Скачайте из магазина!',
    savedRealHeading: 'Сохранённые из Google Play',
    browserInstalledHeading: 'Установленные браузерные игры',
    showing: (n: number) => `${n} элементов`,
    loadMore: 'Показать ещё',
  },
};

export default function PlayMarketApp({
  onOpenInChrome,
  initialTab = 'real',
}: PlayMarketAppProps) {
  const { language } = useLanguage();
  const c = COPY[language];

  const [tab, setTab] = useState<'real' | 'browser' | 'installed'>(initialTab);
  const [realCategory, setRealCategory] = useState<RealStoreCategory>('all');
  const [browserCategory, setBrowserCategory] = useState<'all' | GameCategory>('all');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [activeGame, setActiveGame] = useState<PlayGame | null>(null);
  const [selectedReal, setSelectedReal] = useState<RealPlayStoreItem | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  const [installedIds, setInstalledIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(INSTALLED_KEY);
      if (!raw) return ['game-001-arcade'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [savedRealIds, setSavedRealIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_PLAY_KEY);
      if (!raw) return ['com.tencent.ig', 'org.telegram.messenger'];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(INSTALLED_KEY, JSON.stringify(installedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [installedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PLAY_KEY, JSON.stringify(savedRealIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedRealIds]);

  const startInstall = (id: string) => {
    if (progressMap[id] !== undefined || installedIds.includes(id)) return;
    setProgressMap((prev) => ({ ...prev, [id]: 8 }));
    const timer = window.setInterval(() => {
      setProgressMap((prev) => {
        const curr = prev[id] ?? 0;
        const next = Math.min(100, curr + 18 + Math.round(Math.random() * 16));
        if (next >= 100) {
          window.clearInterval(timer);
          setInstalledIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
          const rest = { ...prev };
          delete rest[id];
          return rest;
        }
        return { ...prev, [id]: next };
      });
    }, 180);
  };

  const uninstall = (id: string) => {
    setInstalledIds((prev) => prev.filter((item) => item !== id));
  };

  const toggleSavedReal = (packageId: string) => {
    setSavedRealIds((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId]
    );
  };

  const filteredReal = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REAL_PLAY_STORE_ITEMS.filter((item) => {
      if (realCategory !== 'all' && item.category !== realCategory) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.developer.toLowerCase().includes(q) &&
        !item.packageId.toLowerCase().includes(q) &&
        !item.description[language].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [realCategory, query, language]);

  const filteredBrowser = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLAY_GAMES.filter((g) => {
      if (browserCategory !== 'all' && g.category !== browserCategory) return false;
      if (
        q &&
        !g.title.toLowerCase().includes(q) &&
        !g.description[language].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [browserCategory, query, language]);

  const installedBrowserGames = useMemo(
    () => PLAY_GAMES.filter((g) => installedIds.includes(g.id)),
    [installedIds]
  );

  const savedRealItems = useMemo(
    () => REAL_PLAY_STORE_ITEMS.filter((item) => savedRealIds.includes(item.packageId)),
    [savedRealIds]
  );

  if (activeGame) {
    return <GameRunner game={activeGame} onBack={() => setActiveGame(null)} />;
  }

  if (selectedReal) {
    const officialUrl = getPlayStoreUrl(selectedReal.packageId);
    const isSaved = savedRealIds.includes(selectedReal.packageId);

    return (
      <div className="space-y-5 p-4 sm:p-5">
        <button
          type="button"
          onClick={() => setSelectedReal(null)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.back}</span>
        </button>

        <div
          className="flex flex-col gap-4 rounded-3xl border border-[var(--surface-border)] p-5 sm:flex-row sm:items-center"
          style={{
            background: `linear-gradient(135deg, ${selectedReal.accent}24, ${selectedReal.accent2}16)`,
          }}
        >
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl text-4xl shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${selectedReal.accent}, ${selectedReal.accent2})`,
            }}
          >
            {selectedReal.symbol}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {selectedReal.title}
            </h2>
            <p className="text-sm text-[var(--accent-secondary)]">{selectedReal.developer}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 text-amber-400">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                {selectedReal.rating}
              </span>
              <span>·</span>
              <span>{selectedReal.downloads}</span>
              <span>·</span>
              <span>{selectedReal.price === 'free' ? c.free : c.paid}</span>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {selectedReal.description[language]}
        </p>

        <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 text-xs sm:grid-cols-3 dark:bg-white/[0.03]">
          <div>
            <p className="text-[var(--text-muted)]">{c.developerLabel}</p>
            <p className="mt-0.5 font-medium text-[var(--text-primary)]">
              {selectedReal.developer}
            </p>
          </div>
          <div>
            <p className="text-[var(--text-muted)]">{c.downloadsLabel}</p>
            <p className="mt-0.5 font-medium text-[var(--text-primary)]">
              {selectedReal.downloads}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[var(--text-muted)]">{c.packageLabel}</p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--accent-secondary)]">
              {selectedReal.packageId}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 flex-1 min-w-[210px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-colors hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{c.installFromGooglePlay}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          {onOpenInChrome && (
            <button
              type="button"
              onClick={() => onOpenInChrome(officialUrl)}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/12 px-4 text-xs font-semibold text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)]/22"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{c.openInChrome}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleSavedReal(selectedReal.packageId)}
            className={`inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-semibold ${
              isSaved
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-400'
                : 'border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] dark:bg-white/5'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isSaved ? c.savedItem : c.saveItem}</span>
          </button>
        </div>

        <p className="rounded-2xl border border-white/10 bg-slate-900/5 p-3 text-xs leading-relaxed text-[var(--text-muted)] dark:bg-white/[0.03]">
          {c.realHint}
        </p>
      </div>
    );
  }

  const displayedBrowser = filteredBrowser.slice(0, visibleLimit);
  const trimmedQuery = query.trim();

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            <span className="neon-gradient-text">{c.title}</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)]">{c.subtitle}</p>
        </div>

        <a
          href="https://play.google.com/store/games"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/35 hover:bg-emerald-500/25"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{c.openFullPlayStore}</span>
        </a>
      </div>

      {/* Store Switcher Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 p-1 dark:bg-white/5">
        <button
          type="button"
          onClick={() => {
            setTab('real');
            setQuery('');
          }}
          className={`flex-1 min-w-[120px] cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            tab === 'real' ? 'bg-emerald-500 text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {c.realTab} ({REAL_PLAY_STORE_ITEMS.length}+)
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('browser');
            setVisibleLimit(24);
            setQuery('');
          }}
          className={`flex-1 min-w-[140px] cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            tab === 'browser' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {c.browserTab}
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('installed');
            setQuery('');
          }}
          className={`flex-1 min-w-[120px] cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            tab === 'installed' ? 'bg-[var(--accent-secondary)] text-slate-950' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {c.installedTab} ({installedIds.length + savedRealIds.length})
        </button>
      </div>

      {/* Real Google Play Store Tab */}
      {tab === 'real' && (
        <div className="space-y-3">
          <p className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {c.realHint}
          </p>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.searchReal}
              className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-400 focus:outline-none dark:bg-white/5"
            />
          </div>

          {trimmedQuery && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={getPlayStoreSearchUrl(trimmedQuery, 'apps')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.searchOnGooglePlay(trimmedQuery)}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              {onOpenInChrome && (
                <button
                  type="button"
                  onClick={() => onOpenInChrome(getPlayStoreSearchUrl(trimmedQuery, 'apps'))}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-3 py-2 text-xs font-semibold text-[var(--text-primary)] dark:bg-white/5"
                >
                  <Globe className="h-3.5 w-3.5 text-[#20C8E5]" aria-hidden="true" />
                  <span>{c.openInChrome}</span>
                </button>
              )}
            </div>
          )}

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {REAL_STORE_CATEGORIES.map((cat) => {
              const active = realCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setRealCategory(cat.id)}
                  className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-emerald-500 text-white'
                      : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
                  }`}
                >
                  {cat.label[language]}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-[11px] text-[var(--text-muted)]">
            {c.showing(filteredReal.length)}
          </p>

          {filteredReal.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">{c.empty}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredReal.map((item) => {
                const url = getPlayStoreUrl(item.packageId);
                const isSaved = savedRealIds.includes(item.packageId);
                return (
                  <article
                    key={item.packageId}
                    onClick={() => setSelectedReal(item)}
                    className="flex cursor-pointer flex-col gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 transition-colors hover:border-emerald-400/50 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${item.accent}, ${item.accent2})`,
                        }}
                      >
                        {item.symbol}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                          {item.title}
                        </h3>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          {item.developer}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-0.5 text-amber-400">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {item.rating}
                          </span>
                          <span>·</span>
                          <span>{item.downloads}</span>
                          <span>·</span>
                          <span>{item.price === 'free' ? c.free : c.paid}</span>
                        </div>
                      </div>
                    </div>

                    <p className="line-clamp-2 flex-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {item.description[language]}
                    </p>

                    <div className="flex items-center gap-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-xs font-semibold text-white hover:bg-emerald-400"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.install}</span>
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSavedReal(item.packageId);
                        }}
                        aria-label={isSaved ? c.savedItem : c.saveItem}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border ${
                          isSaved
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-400'
                            : 'border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-muted)] dark:bg-white/5'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 200 Built-in Playable Browser Games Tab */}
      {tab === 'browser' && (
        <div className="space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(24);
              }}
              placeholder={c.searchBrowser}
              className="w-full rounded-xl border border-[var(--surface-border)] bg-slate-900/5 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none dark:bg-white/5"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {GAME_CATEGORIES.map((cat) => {
              const active = browserCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setBrowserCategory(cat.id);
                    setVisibleLimit(24);
                  }}
                  className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'neon-button text-white'
                      : 'border border-[var(--surface-border)] bg-slate-900/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:bg-white/5'
                  }`}
                >
                  {cat.label[language]}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-[11px] text-[var(--text-muted)]">
            {c.showing(filteredBrowser.length)}
          </p>

          {displayedBrowser.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">{c.empty}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {displayedBrowser.map((game) => {
                const installed = installedIds.includes(game.id);
                const pct = progressMap[game.id];
                const installing = pct !== undefined;

                return (
                  <article
                    key={game.id}
                    className="flex flex-col gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3.5 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${game.config.accent}, ${game.config.accent2})`,
                        }}
                      >
                        {game.config.symbol}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                          {game.title}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-0.5 text-amber-400">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            {game.rating}
                          </span>
                          <span>·</span>
                          <span>{game.sizeMb} MB</span>
                          {installed && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="line-clamp-2 flex-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {game.description[language]}
                    </p>

                    {installing ? (
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px] text-[var(--accent-secondary)]">
                          <span>{c.installing}...</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-[width] duration-150"
                            style={{
                              width: `${pct}%`,
                              background: `linear-gradient(90deg, ${game.config.accent}, ${game.config.accent2})`,
                            }}
                          />
                        </div>
                      </div>
                    ) : installed ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveGame(game)}
                          className="neon-button flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-white"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>{c.play}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => uninstall(game.id)}
                          aria-label={c.remove}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startInstall(game.id)}
                        className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/12 text-xs font-semibold text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)]/22"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.install}</span>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {visibleLimit < filteredBrowser.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 24)}
                className="cursor-pointer rounded-xl border border-[var(--surface-border)] bg-slate-900/5 px-5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/55 dark:bg-white/5"
              >
                {c.loadMore} ({filteredBrowser.length - visibleLimit}+)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Installed & Saved Tab */}
      {tab === 'installed' && (
        <div className="space-y-5">
          {installedBrowserGames.length === 0 && savedRealItems.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">{c.noInstalled}</p>
          ) : (
            <>
              {savedRealItems.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-emerald-400">
                    {c.savedRealHeading} ({savedRealItems.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {savedRealItems.map((item) => (
                      <div
                        key={item.packageId}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3 dark:bg-white/[0.03]"
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                          style={{
                            background: `linear-gradient(135deg, ${item.accent}, ${item.accent2})`,
                          }}
                        >
                          {item.symbol}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {item.title}
                          </p>
                          <p className="truncate text-[10px] text-[var(--text-muted)]">
                            {item.developer}
                          </p>
                        </div>
                        <a
                          href={getPlayStoreUrl(item.packageId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-400"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span>Play</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleSavedReal(item.packageId)}
                          aria-label={c.remove}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {installedBrowserGames.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-[var(--accent-secondary)]">
                    {c.browserInstalledHeading} ({installedBrowserGames.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {installedBrowserGames.map((game) => (
                      <div
                        key={game.id}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--surface-border)] bg-slate-900/5 p-3 dark:bg-white/[0.03]"
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
                          style={{
                            background: `linear-gradient(135deg, ${game.config.accent}, ${game.config.accent2})`,
                          }}
                        >
                          {game.config.symbol}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                            {game.title}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">{game.sizeMb} MB</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveGame(game)}
                          className="neon-button inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold text-white"
                        >
                          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>{c.play}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => uninstall(game.id)}
                          aria-label={c.remove}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
