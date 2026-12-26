import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ExternalLink,
  Globe,
  Home,
  Plus,
  RotateCw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { DESKTOP_APPS, type AppId } from '../../../data/desktopApps';
import { useLanguage } from '../../../contexts/LanguageContext';
import {
  EMBEDDABLE_APP_IDS,
  normalizeChromeInput,
  resolveChromeUrl,
} from './chromeHelpers';
import {
  GitHubExplorerView,
  MultiSearchView,
  PlayStoreBridgeView,
  WikiArticleView,
} from './ChromeLiveViews';

interface ChromeAppProps {
  renderOsApp?: (appId: AppId) => ReactNode;
  onOpenOsApp?: (appId: AppId) => void;
  incomingUrl?: { url: string; nonce: number } | null;
}

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  history: string[];
  historyIndex: number;
  loading: boolean;
}

interface BookmarkItem {
  title: string;
  url: string;
  color: string;
}

const BOOKMARKS_KEY = 'mirziyo_os_chrome_bookmarks';
const HISTORY_KEY = 'mirziyo_os_chrome_history';

const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  { title: 'Mirziyo Site', url: 'https://mysayt.lovable.app/', color: '#7667FF' },
  { title: 'Play Market', url: 'mirziyo://playMarket', color: '#10B981' },
  { title: 'Wikipedia', url: 'https://uz.wikipedia.org/wiki/O%CA%BBzbekiston', color: '#38BDF8' },
  { title: 'GitHub', url: 'https://github.com', color: '#A78BFA' },
  { title: 'Map', url: 'https://www.openstreetmap.org', color: '#22C55E' },
  { title: 'Google Play', url: 'https://play.google.com/store/games', color: '#14B8A6' },
  { title: 'Archive', url: 'https://archive.org', color: '#20C8E5' },
  { title: 'Google', url: 'https://www.google.com', color: '#F59E0B' },
  { title: 'YouTube', url: 'https://www.youtube.com', color: '#EF4444' },
];

const COPY = {
  uz: {
    newTab: 'Yangi oyna',
    placeholder: 'Manzil, YouTube havola, ilova yoki qidiruv...',
    searchHero: 'Saytlar, videolar, GitHub, Wikipedia va Mirziyo OS ilovalari bir oynada',
    searchBtn: 'Ochish',
    osAppsHeading: 'Chrome ichida ilovalarni ochish',
    popOut: 'Alohida oyna',
    recent: 'Yaqinda ko‘rilganlar',
    clearHistory: 'Tarixni tozalash',
    iframeHint: 'Agar sayt xavfsizlik sababli oyna ichida ochilmasa:',
    openExternal: 'Alohida oynada ochish',
    blockedTitle: (host: string) => `${host} tashqi oynada ochiladi`,
    blockedDesc:
      'Bu sayt xavfsizlik qoidasi (X-Frame-Options) sababli brauzer ichidagi ichki ramkada ochilishga ruxsat bermaydi. Quyidagi tugma orqali to‘liq versiyasini oching yoki qidiruvdan foydalaning.',
    openSite: 'Saytni to‘liq ochish',
    searchInside: 'Ichki qidiruvda izlash',
  },
  en: {
    newTab: 'New Tab',
    placeholder: 'Enter URL, YouTube link, app, or search...',
    searchHero: 'Sites, videos, GitHub, Wikipedia, and Mirziyo OS apps inside one browser',
    searchBtn: 'Open',
    osAppsHeading: 'Open apps directly inside Chrome',
    popOut: 'Pop out',
    recent: 'Recent history',
    clearHistory: 'Clear history',
    iframeHint: 'If a site blocks embedding inside an iframe:',
    openExternal: 'Open in new tab',
    blockedTitle: (host: string) => `${host} opens in a full browser tab`,
    blockedDesc:
      'This website sets security headers (X-Frame-Options) that prevent framing inside another page. Open the full site directly or use the built-in search below.',
    openSite: 'Open full site',
    searchInside: 'Search inside Chrome',
  },
  ru: {
    newTab: 'Новая вкладка',
    placeholder: 'Адрес, ссылка YouTube, приложение или поиск...',
    searchHero: 'Сайты, видео, GitHub, Wikipedia и приложения Mirziyo OS в одном окне',
    searchBtn: 'Открыть',
    osAppsHeading: 'Открыть приложения прямо в Chrome',
    popOut: 'В отдельном окне',
    recent: 'Недавние',
    clearHistory: 'Очистить историю',
    iframeHint: 'Если сайт запрещает показ внутри окна:',
    openExternal: 'Открыть в новой вкладке',
    blockedTitle: (host: string) => `${host} открывается в полной вкладке`,
    blockedDesc:
      'Этот сайт запрещает встраивание во внутреннее окно (X-Frame-Options). Откройте полную версию кнопкой ниже или используйте встроенный поиск.',
    openSite: 'Открыть полный сайт',
    searchInside: 'Искать внутри Chrome',
  },
};

function makeTab(url = '', title = 'New Tab'): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    url,
    history: [url],
    historyIndex: 0,
    loading: false,
  };
}

export default function ChromeApp({
  renderOsApp,
  onOpenOsApp,
  incomingUrl,
}: ChromeAppProps) {
  const { language, t } = useLanguage();
  const c = COPY[language];

  const getTitleForUrl = (url: string): string => {
    const resolved = resolveChromeUrl(url);
    switch (resolved.kind) {
      case 'newtab':
        return c.newTab;
      case 'search':
        return resolved.query || c.newTab;
      case 'osApp':
        return t.desktop.apps[resolved.appId];
      case 'wikiArticle':
        return resolved.title;
      case 'github':
        return resolved.username
          ? `GitHub: ${resolved.username}${resolved.repo ? `/${resolved.repo}` : ''}`
          : 'GitHub';
      case 'playStore':
        return 'Google Play';
      case 'embed':
        return resolved.label;
      case 'blockedHint':
        return resolved.host;
      case 'iframe':
        try {
          return new URL(resolved.url).hostname.replace(/^www\./, '');
        } catch {
          return c.newTab;
        }
    }
  };

  const [tabs, setTabs] = useState<BrowserTab[]>(() => [makeTab('', c.newTab)]);
  const [activeId, setActiveId] = useState<string>(() => tabs[0].id);
  const [addressInput, setAddressInput] = useState('');
  const [heroSearch, setHeroSearch] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (!raw) return DEFAULT_BOOKMARKS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BOOKMARKS;
    } catch {
      return DEFAULT_BOOKMARKS;
    }
  });

  const [historyList, setHistoryList] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const activeTab = tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  useEffect(() => {
    if (!incomingUrl?.url) return;
    const normalized = normalizeChromeInput(incomingUrl.url);
    const nextTab = makeTab(normalized, getTitleForUrl(normalized));
    setTabs((prev) => [...prev, nextTab]);
    setActiveId(nextTab.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingUrl?.nonce]);

  useEffect(() => {
    if (!activeTab) return;
    if (!activeTab.url) setAddressInput('');
    else if (activeTab.url.startsWith('search:')) setAddressInput(activeTab.url.slice(7));
    else setAddressInput(activeTab.url);
  }, [activeTab?.id, activeTab?.url]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(historyList.slice(0, 20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [historyList]);

  const navigateTab = (rawInput: string) => {
    const targetUrl = normalizeChromeInput(rawInput);
    const targetTitle = getTitleForUrl(targetUrl);

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const nextHistory = [...tab.history.slice(0, tab.historyIndex + 1), targetUrl];
        return {
          ...tab,
          url: targetUrl,
          title: targetTitle,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
          loading: resolveChromeUrl(targetUrl).kind === 'iframe',
        };
      })
    );

    if (targetUrl && !targetUrl.startsWith('search:')) {
      setHistoryList((prev) => [targetUrl, ...prev.filter((u) => u !== targetUrl)].slice(0, 20));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateTab(addressInput);
  };

  const goBack = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id || tab.historyIndex <= 0) return tab;
        const idx = tab.historyIndex - 1;
        const url = tab.history[idx];
        return { ...tab, url, title: getTitleForUrl(url), historyIndex: idx, loading: false };
      })
    );
  };

  const goForward = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id || tab.historyIndex >= tab.history.length - 1) return tab;
        const idx = tab.historyIndex + 1;
        const url = tab.history[idx];
        return { ...tab, url, title: getTitleForUrl(url), historyIndex: idx, loading: false };
      })
    );
  };

  const addTab = () => {
    const next = makeTab('', c.newTab);
    setTabs((prev) => [...prev, next]);
    setActiveId(next.id);
  };

  const closeTab = (id: string) => {
    setTabs((prev) => {
      if (prev.length === 1) {
        const fresh = makeTab('', c.newTab);
        setActiveId(fresh.id);
        return [fresh];
      }
      const idx = prev.findIndex((item) => item.id === id);
      const next = prev.filter((item) => item.id !== id);
      if (id === activeId) {
        setActiveId(next[Math.max(0, idx - 1)].id);
      }
      return next;
    });
  };

  const resolved = resolveChromeUrl(activeTab.url);
  const canBookmark =
    Boolean(activeTab.url) && !activeTab.url.startsWith('search:');
  const isCurrentBookmarked =
    canBookmark && bookmarks.some((b) => b.url === activeTab.url);

  const toggleBookmark = () => {
    if (!canBookmark) return;
    if (isCurrentBookmarked) {
      setBookmarks((prev) => prev.filter((b) => b.url !== activeTab.url));
    } else {
      setBookmarks((prev) => [
        ...prev,
        { title: getTitleForUrl(activeTab.url), url: activeTab.url, color: '#20C8E5' },
      ]);
    }
  };

  const canBack = activeTab.historyIndex > 0;
  const canForward = activeTab.historyIndex < activeTab.history.length - 1;
  const externalHref =
    resolved.kind === 'iframe'
      ? resolved.url
      : resolved.kind === 'embed' ||
          resolved.kind === 'blockedHint' ||
          resolved.kind === 'wikiArticle' ||
          resolved.kind === 'github' ||
          resolved.kind === 'playStore'
        ? resolved.originalUrl
        : null;

  return (
    <div className="flex h-full min-h-[420px] flex-col bg-[#0D1322] text-[var(--text-primary)]">
      {/* Chrome Tab Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#090E1B] px-2 pt-2">
        {tabs.map((tab) => {
          const active = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => setActiveId(tab.id)}
              className={`group flex h-8 max-w-[180px] min-w-[110px] shrink-0 cursor-pointer items-center gap-1.5 rounded-t-xl px-2.5 text-xs transition-colors ${
                active
                  ? 'bg-[#141D33] text-white'
                  : 'bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-slate-200'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-[#20C8E5]" aria-hidden="true" />
              <span className="truncate flex-1">{tab.title}</span>
              <button
                type="button"
                aria-label="Close tab"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
                className="flex h-4 w-4 items-center justify-center rounded hover:bg-white/15"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={addTab}
          aria-label={c.newTab}
          className="mb-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation + Omnibox Toolbar */}
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#141D33] px-2.5 py-2">
        <button
          type="button"
          onClick={goBack}
          disabled={!canBack}
          aria-label="Back"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 disabled:opacity-35"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={!canForward}
          aria-label="Forward"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 disabled:opacity-35"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setReloadTick((n) => n + 1)}
          aria-label="Reload"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
        >
          <RotateCw
            className={`h-3.5 w-3.5 ${activeTab.loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          onClick={() => navigateTab('')}
          aria-label="Home"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
        </button>

        <form onSubmit={handleSubmit} className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder={c.placeholder}
            className="h-8 w-full rounded-full border border-white/10 bg-[#0A1020] pr-9 pl-9 text-xs text-white placeholder:text-slate-400 focus:border-[#20C8E5] focus:outline-none"
          />
          {canBookmark && (
            <button
              type="button"
              onClick={toggleBookmark}
              aria-label="Bookmark"
              className="absolute right-2.5 cursor-pointer text-slate-400 hover:text-amber-400"
            >
              <Star
                className={`h-3.5 w-3.5 ${isCurrentBookmarked ? 'fill-amber-400 text-amber-400' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </form>

        {externalHref && (
          <a
            href={externalHref}
            target="_blank"
            rel="noopener noreferrer"
            title={c.openExternal}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-[#10182B] px-3 py-1.5">
        {bookmarks.map((bm) => (
          <button
            key={bm.url}
            type="button"
            onClick={() => navigateTab(bm.url)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Bookmark className="h-3 w-3" style={{ color: bm.color }} aria-hidden="true" />
            <span>{bm.title}</span>
          </button>
        ))}
      </div>

      {/* Viewport */}
      <div className="relative flex-1 overflow-auto bg-[#0B101E]">
        {resolved.kind === 'newtab' && (
          <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-8 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#7667FF] to-[#20C8E5] bg-clip-text text-transparent">
                Chrome
              </span>
            </h2>
            <p className="mt-1.5 text-xs text-slate-400">{c.searchHero}</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigateTab(heroSearch);
              }}
              className="mt-5 flex w-full max-w-lg items-center gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder={c.placeholder}
                  className="h-11 w-full rounded-full border border-white/15 bg-[#121A30] pr-4 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-[#20C8E5] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="neon-button h-11 cursor-pointer rounded-full px-5 text-xs font-semibold text-white"
              >
                {c.searchBtn}
              </button>
            </form>

            {/* Quick Web Bookmarks */}
            <div className="mt-7 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
              {bookmarks.slice(0, 8).map((bm) => (
                <button
                  key={bm.url}
                  type="button"
                  onClick={() => navigateTab(bm.url)}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs font-medium text-slate-200 transition-colors hover:border-[#20C8E5]/50 hover:bg-white/[0.06]"
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold"
                    style={{ backgroundColor: `${bm.color}30`, color: bm.color }}
                  >
                    {bm.title.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="truncate w-full">{bm.title}</span>
                </button>
              ))}
            </div>

            {/* Built-in OS Apps Launcher inside Chrome */}
            {renderOsApp && (
              <div className="mt-7 w-full text-left">
                <p className="mb-2.5 text-xs font-semibold text-[#20C8E5]">{c.osAppsHeading}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
                  {EMBEDDABLE_APP_IDS.map((appId) => {
                    const meta = DESKTOP_APPS.find((a) => a.id === appId);
                    if (!meta) return null;
                    const Icon = meta.icon;
                    return (
                      <button
                        key={appId}
                        type="button"
                        onClick={() => navigateTab(`mirziyo://${appId}`)}
                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 text-[10px] text-slate-300 transition-colors hover:border-[#7667FF]/55 hover:bg-white/[0.07] hover:text-white"
                      >
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${meta.accent}25`, color: meta.accent }}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="truncate w-full text-center">
                          {t.desktop.apps[appId]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {historyList.length > 0 && (
              <div className="mt-7 w-full text-left">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                  <span>{c.recent}</span>
                  <button
                    type="button"
                    onClick={() => setHistoryList([])}
                    className="cursor-pointer hover:text-rose-400"
                  >
                    {c.clearHistory}
                  </button>
                </div>
                <div className="space-y-1">
                  {historyList.slice(0, 6).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => navigateTab(item)}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-left font-mono text-[11px] text-slate-300 hover:bg-white/5"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0 text-[#20C8E5]" aria-hidden="true" />
                      <span className="truncate">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {resolved.kind === 'osApp' && renderOsApp && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#121A2E] px-3 py-1.5 text-[11px] text-slate-300">
              <span className="font-mono text-[#20C8E5]">mirziyo://{resolved.appId}</span>
              {onOpenOsApp && (
                <button
                  type="button"
                  onClick={() => onOpenOsApp(resolved.appId)}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-white hover:text-[#20C8E5]"
                >
                  <AppWindow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.popOut}</span>
                </button>
              )}
            </div>
            <div className="flex-1 overflow-auto bg-[var(--surface-solid,transparent)]">
              {renderOsApp(resolved.appId)}
            </div>
          </div>
        )}

        {resolved.kind === 'search' && (
          <MultiSearchView
            key={`${resolved.query}-${reloadTick}`}
            query={resolved.query}
            language={language}
            onNavigate={navigateTab}
          />
        )}

        {resolved.kind === 'wikiArticle' && (
          <WikiArticleView
            key={`${resolved.lang}-${resolved.title}-${reloadTick}`}
            lang={resolved.lang}
            title={resolved.title}
            originalUrl={resolved.originalUrl}
            onNavigate={navigateTab}
          />
        )}

        {resolved.kind === 'github' && (
          <GitHubExplorerView
            key={`${resolved.username || 'top'}-${resolved.repo || ''}-${reloadTick}`}
            username={resolved.username}
            repo={resolved.repo}
            originalUrl={resolved.originalUrl}
            onNavigate={navigateTab}
          />
        )}

        {resolved.kind === 'playStore' && (
          <PlayStoreBridgeView
            packageId={resolved.packageId}
            query={resolved.query}
            originalUrl={resolved.originalUrl}
            language={language}
            onOpenPlayApp={() => navigateTab('mirziyo://playMarket')}
          />
        )}

        {resolved.kind === 'embed' && (
          <div className="flex h-full min-h-[360px] flex-col">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#121A2E] px-3 py-1.5 text-[11px] text-slate-300">
              <span>{resolved.label}</span>
              <a
                href={resolved.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#20C8E5] hover:underline"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span>{c.openExternal}</span>
              </a>
            </div>
            <iframe
              key={`${activeTab.id}-${resolved.embedUrl}-${reloadTick}`}
              src={resolved.embedUrl}
              title={resolved.label}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
              referrerPolicy="no-referrer"
              className="w-full flex-1 bg-black"
            />
          </div>
        )}

        {resolved.kind === 'blockedHint' && (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/5 text-[#20C8E5]">
              <Globe className="h-8 w-8" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              {c.blockedTitle(resolved.host)}
            </h3>
            <p className="text-xs leading-relaxed text-slate-300">{c.blockedDesc}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <a
                href={resolved.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neon-button inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.openSite}</span>
              </a>
              <button
                type="button"
                onClick={() => navigateTab(`search:${resolved.host.replace(/\.(com|org|net)$/, '')}`)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.searchInside}</span>
              </button>
            </div>
          </div>
        )}

        {resolved.kind === 'iframe' && (
          <div className="flex h-full min-h-[360px] flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#121A2E] px-3 py-1.5 text-[11px] text-slate-300">
              <span>{c.iframeHint}</span>
              <a
                href={resolved.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#20C8E5] hover:underline"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                <span>{c.openExternal}</span>
              </a>
            </div>
            <iframe
              key={`${activeTab.id}-${resolved.url}-${reloadTick}`}
              src={resolved.url}
              title={activeTab.title}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
              referrerPolicy="no-referrer"
              onLoad={() =>
                setTabs((prev) =>
                  prev.map((tab) => (tab.id === activeTab.id ? { ...tab, loading: false } : tab))
                )
              }
              className="w-full flex-1 bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
