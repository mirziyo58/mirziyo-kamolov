import { useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Github, Globe, Search, Star } from 'lucide-react';
import type { Language } from '../../../i18n/types';
import {
  getPlayStoreSearchUrl,
  getPlayStoreUrl,
  REAL_PLAY_STORE_ITEMS,
} from '../../../data/realPlayStore';
import { sanitizeUrl } from '../../../utils/url';

interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
}

interface RepoItem {
  id: number;
  name: string;
  fullName: string;
  description: string;
  stars: number;
  language: string;
  url: string;
}

interface GitHubProfile {
  login: string;
  name: string;
  bio: string;
  avatarUrl: string;
  followers: number;
  publicRepos: number;
  url: string;
}

export function WikiArticleView({
  lang,
  title,
  originalUrl,
  onNavigate,
}: {
  lang: string;
  title: string;
  originalUrl: string;
  onNavigate: (url: string) => void;
}) {
  const [article, setArticle] = useState<WikiSummary | null>(null);
  const [fullText, setFullText] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFullText('');

    const safeLang = /^[a-z]{2,3}$/.test(lang) ? lang : 'uz';
    const summaryApi = `https://${safeLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title.replace(/ /g, '_')
    )}`;
    const extractApi = `https://${safeLang}.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&origin=*&format=json&titles=${encodeURIComponent(
      title
    )}`;

    Promise.all([
      fetch(summaryApi).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(extractApi).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([summaryData, extractData]) => {
        if (cancelled) return;
        if (summaryData && typeof summaryData.title === 'string') {
          setArticle({
            title: summaryData.title,
            extract: typeof summaryData.extract === 'string' ? summaryData.extract : '',
            thumbnail:
              summaryData.thumbnail?.source
                ? sanitizeUrl(summaryData.thumbnail.source, '')
                : undefined,
            url: sanitizeUrl(summaryData.content_urls?.desktop?.page || originalUrl, originalUrl),
          });
        } else {
          setArticle(null);
        }

        const pages = extractData?.query?.pages;
        if (pages && typeof pages === 'object') {
          const first = Object.values(pages)[0] as { extract?: string } | undefined;
          if (first && typeof first.extract === 'string') {
            setFullText(first.extract.slice(0, 6000));
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, title, originalUrl]);

  if (loading) {
    return <p className="p-8 text-center text-xs text-slate-400">Wikipedia yuklanmoqda...</p>;
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-xl space-y-3 p-6 text-center">
        <p className="text-sm text-slate-300">Maqola topilmadi: {title}</p>
        <button
          type="button"
          onClick={() => onNavigate(`search:${title}`)}
          className="cursor-pointer rounded-xl bg-[#20C8E5]/20 px-4 py-2 text-xs font-semibold text-[#20C8E5]"
        >
          Qidirish
        </button>
      </div>
    );
  }

  const paragraphs = (fullText || article.extract)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 20);

  return (
    <article className="mx-auto max-w-3xl space-y-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#20C8E5]">
            Wikipedia · {lang.toUpperCase()}
          </p>
          <h1 className="font-display text-2xl font-bold text-white">{article.title}</h1>
        </div>
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#20C8E5] hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wikipedia</span>
        </a>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row">
        {article.thumbnail && (
          <img
            src={article.thumbnail}
            alt={article.title}
            className="h-44 w-44 shrink-0 rounded-2xl border border-white/10 object-cover"
          />
        )}
        <div className="space-y-3 text-sm leading-relaxed text-slate-200">
          {paragraphs.map((p, idx) =>
            p.startsWith('==') ? (
              <h2 key={idx} className="pt-2 font-display text-base font-bold text-white">
                {p.replace(/=+/g, '').trim()}
              </h2>
            ) : (
              <p key={idx}>{p}</p>
            )
          )}
        </div>
      </div>
    </article>
  );
}

export function GitHubExplorerView({
  username,
  repo,
  originalUrl,
  onNavigate,
}: {
  username?: string;
  repo?: string;
  originalUrl: string;
  onNavigate: (url: string) => void;
}) {
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<RepoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setProfile(null);
    setRepos([]);

    const safeUser = username && /^[\w-]+$/.test(username) ? username : '';
    const safeRepo = repo && /^[\w.-]+$/.test(repo) ? repo : '';

    if (safeUser && !safeRepo) {
      Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(safeUser)}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`https://api.github.com/users/${encodeURIComponent(safeUser)}/repos?sort=stars&per_page=12`)
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
      ])
        .then(([userData, repoList]) => {
          if (cancelled) return;
          if (userData && typeof userData.login === 'string') {
            setProfile({
              login: userData.login,
              name: userData.name || userData.login,
              bio: userData.bio || '',
              avatarUrl: sanitizeUrl(userData.avatar_url || '', ''),
              followers: Number(userData.followers || 0),
              publicRepos: Number(userData.public_repos || 0),
              url: sanitizeUrl(userData.html_url || originalUrl, originalUrl),
            });
          }
          if (Array.isArray(repoList)) {
            setRepos(
              repoList.map((r) => ({
                id: Number(r.id),
                name: String(r.name || ''),
                fullName: String(r.full_name || ''),
                description: String(r.description || ''),
                stars: Number(r.stargazers_count || 0),
                language: String(r.language || ''),
                url: sanitizeUrl(r.html_url || '', 'https://github.com'),
              }))
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    } else {
      const q = safeUser && safeRepo ? `${safeUser}/${safeRepo}` : 'stars:>15000';
      fetch(
        `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=12`
      )
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data || !Array.isArray(data.items)) return;
          setRepos(
            data.items.map((r: Record<string, unknown>) => ({
              id: Number(r.id),
              name: String(r.name || ''),
              fullName: String(r.full_name || ''),
              description: String(r.description || ''),
              stars: Number(r.stargazers_count || 0),
              language: String(r.language || ''),
              url: sanitizeUrl(String(r.html_url || ''), 'https://github.com'),
            }))
          );
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [username, repo, originalUrl]);

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2 text-white">
          <Github className="h-5 w-5 text-[#A78BFA]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold">
            {profile ? profile.name : username && repo ? `${username}/${repo}` : 'GitHub Explore'}
          </h2>
        </div>
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#20C8E5] hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>GitHub.com</span>
        </a>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = searchQ.trim().replace(/^@/, '');
          if (t) onNavigate(`https://github.com/${encodeURIComponent(t)}`);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value)}
          placeholder="GitHub username (e.g. facebook, vercel)..."
          className="h-9 flex-1 rounded-xl border border-white/10 bg-[#0A1020] px-3 text-xs text-white placeholder:text-slate-400 focus:border-[#A78BFA] focus:outline-none"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-xl bg-[#7667FF] px-4 text-xs font-semibold text-white"
        >
          Open
        </button>
      </form>

      {profile && (
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          {profile.avatarUrl && (
            <img
              src={profile.avatarUrl}
              alt={profile.login}
              className="h-14 w-14 rounded-full border border-white/15"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold text-white">{profile.name}</p>
            <p className="font-mono text-xs text-slate-400">@{profile.login}</p>
            {profile.bio && <p className="mt-1 text-xs text-slate-300">{profile.bio}</p>}
          </div>
          <div className="text-right font-mono text-[11px] text-slate-400">
            <div>{profile.publicRepos} repos</div>
            <div>{profile.followers} followers</div>
          </div>
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-xs text-slate-400">GitHub API yuklanmoqda...</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {repos.map((r) => (
            <article
              key={r.id}
              className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
            >
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-display text-sm font-bold text-[#38BDF8] hover:underline"
              >
                {r.fullName}
              </a>
              <p className="line-clamp-2 flex-1 text-xs text-slate-300">
                {r.description || 'No description'}
              </p>
              <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
                <span className="inline-flex items-center gap-1 text-amber-400">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  {r.stars.toLocaleString()}
                </span>
                {r.language && <span>{r.language}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function PlayStoreBridgeView({
  packageId,
  query,
  originalUrl,
  language,
  onOpenPlayApp,
}: {
  packageId?: string;
  query?: string;
  originalUrl: string;
  language: Language;
  onOpenPlayApp?: () => void;
}) {
  const matched = packageId
    ? REAL_PLAY_STORE_ITEMS.find((i) => i.packageId === packageId)
    : undefined;

  const targetUrl = packageId
    ? getPlayStoreUrl(packageId)
    : query
      ? getPlayStoreSearchUrl(query)
      : sanitizeUrl(originalUrl, 'https://play.google.com/store/games');

  return (
    <div className="mx-auto max-w-xl space-y-4 p-6 text-center">
      {matched ? (
        <>
          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl text-4xl shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${matched.accent}, ${matched.accent2})`,
            }}
          >
            {matched.symbol}
          </div>
          <h2 className="font-display text-2xl font-bold text-white">{matched.title}</h2>
          <p className="text-xs text-[#20C8E5]">{matched.developer} · {matched.downloads}</p>
          <p className="text-sm leading-relaxed text-slate-300">
            {matched.description[language]}
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display text-2xl font-bold text-emerald-400">Google Play Store</h2>
          <p className="text-xs text-slate-300">
            {query ? `"${query}"` : packageId || 'play.google.com'}
          </p>
        </>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white hover:bg-emerald-400"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Google Play&apos;dan o&apos;rnatish</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        {onOpenPlayApp && (
          <button
            type="button"
            onClick={onOpenPlayApp}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white hover:bg-white/10"
          >
            <span>Mirziyo OS Play Market</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function MultiSearchView({
  query,
  language,
  onNavigate,
}: {
  query: string;
  language: Language;
  onNavigate: (url: string) => void;
}) {
  const [wikiResults, setWikiResults] = useState<Array<{ title: string; snippet: string; url: string }>>([]);
  const [ghResults, setGhResults] = useState<RepoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query.trim()) {
      setWikiResults([]);
      setGhResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const langHost = language === 'ru' ? 'ru' : language === 'en' ? 'en' : 'uz';
    const wikiApi = `https://${langHost}.wikipedia.org/w/api.php?action=opensearch&origin=*&limit=6&search=${encodeURIComponent(
      query
    )}`;
    const ghApi = `https://api.github.com/search/repositories?q=${encodeURIComponent(
      query
    )}&per_page=4`;

    Promise.all([
      fetch(wikiApi).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(ghApi).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([wikiData, ghData]) => {
        if (cancelled) return;
        if (
          Array.isArray(wikiData) &&
          Array.isArray(wikiData[1]) &&
          Array.isArray(wikiData[2]) &&
          Array.isArray(wikiData[3])
        ) {
          const titles = wikiData[1] as string[];
          const descs = wikiData[2] as string[];
          const urls = wikiData[3] as string[];
          setWikiResults(
            titles
              .map((title, i) => ({
                title,
                snippet: descs[i] || '',
                url: sanitizeUrl(urls[i] || '', ''),
              }))
              .filter((x) => x.url)
          );
        } else {
          setWikiResults([]);
        }

        if (ghData && Array.isArray(ghData.items)) {
          setGhResults(
            ghData.items.slice(0, 4).map((r: Record<string, unknown>) => ({
              id: Number(r.id),
              name: String(r.name || ''),
              fullName: String(r.full_name || ''),
              description: String(r.description || ''),
              stars: Number(r.stargazers_count || 0),
              language: String(r.language || ''),
              url: sanitizeUrl(String(r.html_url || ''), 'https://github.com'),
            }))
          );
        } else {
          setGhResults([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, language]);

  const matchingPlayItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return REAL_PLAY_STORE_ITEMS.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.developer.toLowerCase().includes(q) ||
        i.description[language].toLowerCase().includes(q)
    ).slice(0, 4);
  }, [query, language]);

  const encoded = encodeURIComponent(query.trim());

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Search className="h-4 w-4 text-[#20C8E5]" aria-hidden="true" />
        <span className="text-xs text-slate-400">“{query}”</span>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <a
            href={`https://www.google.com/search?q=${encoded}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20"
          >
            Google <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={`https://www.youtube.com/results?search_query=${encoded}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/30"
          >
            YouTube <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={getPlayStoreSearchUrl(query)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/30"
          >
            Play Store <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {matchingPlayItems.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-xs font-semibold text-emerald-400">Google Play</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {matchingPlayItems.map((item) => (
              <div
                key={item.packageId}
                className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl"
                  style={{
                    background: `linear-gradient(135deg, ${item.accent}, ${item.accent2})`,
                  }}
                >
                  {item.symbol}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">{item.title}</p>
                  <p className="truncate text-[10px] text-slate-400">{item.developer}</p>
                </div>
                <a
                  href={getPlayStoreUrl(item.packageId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-[11px] font-semibold text-white"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <p className="py-6 text-center text-xs text-slate-400">Qidirilmoqda...</p>
      ) : (
        <>
          {wikiResults.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8]">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Wikipedia
              </h3>
              {wikiResults.map((res) => (
                <article
                  key={res.url}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(res.url)}
                    className="cursor-pointer text-left font-display text-sm font-bold text-[#38BDF8] hover:underline"
                  >
                    {res.title}
                  </button>
                  <p className="mt-1 truncate font-mono text-[10px] text-emerald-400/80">
                    {res.url}
                  </p>
                  {res.snippet && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{res.snippet}</p>
                  )}
                </article>
              ))}
            </section>
          )}

          {ghResults.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#A78BFA]">
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                GitHub
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ghResults.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate block font-display text-xs font-bold text-[#A78BFA] hover:underline"
                    >
                      {r.fullName}
                    </a>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                      {r.description || 'Repository'}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {wikiResults.length === 0 && ghResults.length === 0 && matchingPlayItems.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-400">
              Natija topilmadi. Yuqoridagi Google / YouTube / Play Store tugmalaridan foydalaning.
            </p>
          )}
        </>
      )}
    </div>
  );
}
