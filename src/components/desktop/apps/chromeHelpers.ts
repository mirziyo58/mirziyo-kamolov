import type { AppId } from '../../../data/desktopApps';
import { isValidHttpUrl, sanitizeUrl } from '../../../utils/url';

export const EMBEDDABLE_APP_IDS: AppId[] = [
  'playMarket',
  'files',
  'notepad',
  'calculator',
  'paint',
  'calendar',
  'projects',
  'bots',
  'about',
  'terminal',
  'mail',
  'game',
  'music',
  'settings',
];

const FRAME_BLOCKED_HOSTS = [
  'google.com',
  'www.google.com',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'instagram.com',
  'www.instagram.com',
  'facebook.com',
  'www.facebook.com',
  'x.com',
  'twitter.com',
  'www.tiktok.com',
  'tiktok.com',
  'telegram.org',
  'web.telegram.org',
  't.me',
  'play.google.com',
  'github.com',
  'www.github.com',
];

export type ResolvedChromeTarget =
  | { kind: 'newtab' }
  | { kind: 'search'; query: string }
  | { kind: 'osApp'; appId: AppId }
  | { kind: 'wikiArticle'; lang: string; title: string; originalUrl: string }
  | { kind: 'github'; username?: string; repo?: string; originalUrl: string }
  | { kind: 'playStore'; packageId?: string; query?: string; originalUrl: string }
  | { kind: 'embed'; embedUrl: string; originalUrl: string; label: string }
  | { kind: 'blockedHint'; host: string; originalUrl: string }
  | { kind: 'iframe'; url: string };

export function parseOsAppUrl(url: string): AppId | null {
  if (!url.startsWith('mirziyo://')) return null;
  const candidate = url.slice('mirziyo://'.length).split(/[/?#]/)[0] as AppId;
  return EMBEDDABLE_APP_IDS.includes(candidate) ? candidate : null;
}

export function resolveChromeUrl(rawUrl: string): ResolvedChromeTarget {
  const url = (rawUrl || '').trim();
  if (!url) return { kind: 'newtab' };
  if (url.startsWith('search:')) {
    return { kind: 'search', query: url.slice('search:'.length).trim() };
  }
  const appId = parseOsAppUrl(url);
  if (appId) return { kind: 'osApp', appId };

  const safeUrl = sanitizeUrl(url, '');
  if (!safeUrl || !isValidHttpUrl(safeUrl)) {
    return { kind: 'search', query: url };
  }

  let parsed: URL;
  try {
    parsed = new URL(safeUrl);
  } catch {
    return { kind: 'search', query: url };
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube video/shorts auto-embed
  if (host === 'youtu.be') {
    const vid = parsed.pathname.slice(1).split('/')[0];
    if (vid && /^[\w-]{6,20}$/.test(vid)) {
      return {
        kind: 'embed',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`,
        originalUrl: safeUrl,
        label: 'YouTube Player',
      };
    }
  }
  if (host === 'www.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com') {
    const vid = parsed.searchParams.get('v');
    if (vid && /^[\w-]{6,20}$/.test(vid)) {
      return {
        kind: 'embed',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`,
        originalUrl: safeUrl,
        label: 'YouTube Player',
      };
    }
    const shorts = parsed.pathname.match(/^\/shorts\/([\w-]{6,20})/);
    if (shorts) {
      return {
        kind: 'embed',
        embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(shorts[1])}`,
        originalUrl: safeUrl,
        label: 'YouTube Shorts',
      };
    }
    const q = parsed.searchParams.get('search_query');
    if (q) {
      return { kind: 'search', query: q };
    }
  }

  // Vimeo video auto-embed
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const match = parsed.pathname.match(/^\/(\d{5,12})/);
    if (match) {
      return {
        kind: 'embed',
        embedUrl: `https://player.vimeo.com/video/${match[1]}`,
        originalUrl: safeUrl,
        label: 'Vimeo Player',
      };
    }
  }

  // Archive.org details auto-embed
  if (host === 'archive.org' || host === 'www.archive.org') {
    const match = parsed.pathname.match(/^\/details\/([\w.-]+)/);
    if (match) {
      return {
        kind: 'embed',
        embedUrl: `https://archive.org/embed/${encodeURIComponent(match[1])}`,
        originalUrl: safeUrl,
        label: 'Internet Archive',
      };
    }
  }

  // Wikipedia article reader
  const wikiMatch = host.match(/^([a-z]{2,3})\.wikipedia\.org$/);
  if (wikiMatch) {
    const pathMatch = parsed.pathname.match(/^\/wiki\/(.+)$/);
    if (pathMatch) {
      return {
        kind: 'wikiArticle',
        lang: wikiMatch[1],
        title: decodeURIComponent(pathMatch[1]).replace(/_/g, ' '),
        originalUrl: safeUrl,
      };
    }
    return { kind: 'search', query: '' };
  }

  // GitHub live explorer
  if (host === 'github.com' || host === 'www.github.com') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    return {
      kind: 'github',
      username: parts[0],
      repo: parts[1],
      originalUrl: safeUrl,
    };
  }

  // Real Google Play Store links
  if (host === 'play.google.com') {
    const pkg = parsed.searchParams.get('id') || undefined;
    const q = parsed.searchParams.get('q') || undefined;
    return {
      kind: 'playStore',
      packageId: pkg,
      query: q,
      originalUrl: safeUrl,
    };
  }

  // OpenStreetMap auto-embed
  if (host === 'www.openstreetmap.org' || host === 'openstreetmap.org') {
    if (parsed.pathname.includes('/export/embed.html')) {
      return { kind: 'iframe', url: safeUrl };
    }
    return {
      kind: 'embed',
      embedUrl:
        'https://www.openstreetmap.org/export/embed.html?bbox=69.14%2C41.22%2C69.38%2C41.38&layer=mapnik',
      originalUrl: safeUrl,
      label: 'OpenStreetMap',
    };
  }

  // Known frame-blocked hosts show a clean interactive launcher instead of a blank box
  if (FRAME_BLOCKED_HOSTS.includes(host)) {
    return { kind: 'blockedHint', host: host.replace(/^www\./, ''), originalUrl: safeUrl };
  }

  return { kind: 'iframe', url: safeUrl };
}

export function normalizeChromeInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (parseOsAppUrl(trimmed)) return trimmed;
  if (isValidHttpUrl(trimmed)) return sanitizeUrl(trimmed);
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?(\?.*)?$/.test(trimmed)) {
    return sanitizeUrl(`https://${trimmed}`);
  }
  return `search:${trimmed}`;
}
