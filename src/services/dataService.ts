import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PROJECTS_DATA, type ProjectItem } from '../data/projects';
import { BOTS_DATA, type BotItem } from '../data/bots';
import { PHOTO_URL } from '../config/profile';
import { sanitizeUrl } from '../utils/url';

export interface SiteSettings {
  photoUrl: string;
  brandLogo: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

const LOCAL_PROJECTS_KEY = 'mirziyo_os_local_projects';
const LOCAL_BOTS_KEY = 'mirziyo_os_local_bots';
const LOCAL_MESSAGES_KEY = 'mirziyo_os_local_messages';
const LOCAL_SITE_SETTINGS_KEY = 'mirziyo_os_local_site_settings';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// --- Site Settings ---
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const defaults: SiteSettings = { photoUrl: PHOTO_URL, brandLogo: 'Mirziyo OS' };
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('photo_url, brand_logo')
      .eq('id', 1)
      .maybeSingle();
    if (!error && data) {
      return {
        photoUrl: sanitizeUrl(data.photo_url || PHOTO_URL),
        brandLogo: (data.brand_logo || 'Mirziyo OS').trim(),
      };
    }
  }
  const local = readLocal<SiteSettings>(LOCAL_SITE_SETTINGS_KEY, defaults);
  return {
    photoUrl: sanitizeUrl(local.photoUrl || PHOTO_URL),
    brandLogo: (local.brandLogo || 'Mirziyo OS').trim(),
  };
}

export async function saveSiteSettings(next: SiteSettings): Promise<SiteSettings> {
  const clean: SiteSettings = {
    photoUrl: sanitizeUrl(next.photoUrl),
    brandLogo: (next.brandLogo || 'Mirziyo OS').trim().slice(0, 32),
  };

  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('site_settings').upsert({
      id: 1,
      photo_url: clean.photoUrl,
      brand_logo: clean.brandLogo,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error('Sozlamalarni saqlashda xatolik yuz berdi.');
    return clean;
  }

  writeLocal(LOCAL_SITE_SETTINGS_KEY, clean);
  return clean;
}

// --- Projects ---
function mapRowToProject(row: Record<string, unknown>): ProjectItem {
  const cat = String(row.category || 'web');
  return {
    id: String(row.id),
    category: cat === 'ui' || cat === 'tools' ? cat : 'web',
    isSample: Boolean(row.is_sample),
    image: sanitizeUrl(String(row.image_url || '')),
    title: {
      uz: String(row.title_uz || ''),
      en: String(row.title_en || row.title_uz || ''),
      ru: String(row.title_ru || row.title_uz || ''),
    },
    shortDesc: {
      uz: String(row.short_desc_uz || ''),
      en: String(row.short_desc_en || row.short_desc_uz || ''),
      ru: String(row.short_desc_ru || row.short_desc_uz || ''),
    },
    fullDesc: {
      uz: String(row.full_desc_uz || row.short_desc_uz || ''),
      en: String(row.full_desc_en || row.short_desc_en || row.short_desc_uz || ''),
      ru: String(row.full_desc_ru || row.short_desc_ru || row.short_desc_uz || ''),
    },
    technologies: Array.isArray(row.technologies) ? row.technologies.map(String) : [],
    liveUrl: sanitizeUrl(String(row.live_url || ''), '#'),
    repoUrl: sanitizeUrl(String(row.repo_url || ''), '#'),
  };
}

export async function fetchProjects(): Promise<ProjectItem[]> {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      return data.map((r) => mapRowToProject(r as Record<string, unknown>));
    }
  }
  return readLocal<ProjectItem[]>(LOCAL_PROJECTS_KEY, PROJECTS_DATA);
}

export async function upsertProject(item: ProjectItem): Promise<ProjectItem> {
  const clean: ProjectItem = {
    ...item,
    image: sanitizeUrl(item.image),
    liveUrl: sanitizeUrl(item.liveUrl, '#'),
    repoUrl: sanitizeUrl(item.repoUrl, '#'),
  };

  if (supabase && isSupabaseConfigured) {
    const payload = {
      category: clean.category,
      is_sample: clean.isSample,
      image_url: clean.image,
      title_uz: clean.title.uz,
      title_en: clean.title.en || clean.title.uz,
      title_ru: clean.title.ru || clean.title.uz,
      short_desc_uz: clean.shortDesc.uz,
      short_desc_en: clean.shortDesc.en || clean.shortDesc.uz,
      short_desc_ru: clean.shortDesc.ru || clean.shortDesc.uz,
      full_desc_uz: clean.fullDesc.uz || clean.shortDesc.uz,
      full_desc_en: clean.fullDesc.en || clean.shortDesc.en || clean.shortDesc.uz,
      full_desc_ru: clean.fullDesc.ru || clean.shortDesc.ru || clean.shortDesc.uz,
      technologies: clean.technologies,
      live_url: clean.liveUrl,
      repo_url: clean.repoUrl,
    };

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      clean.id
    );
    const { data, error } = isUuid
      ? await supabase.from('projects').update(payload).eq('id', clean.id).select().single()
      : await supabase.from('projects').insert(payload).select().single();

    if (error || !data) throw new Error('Loyihani saqlashda xatolik yuz berdi.');
    return mapRowToProject(data as Record<string, unknown>);
  }

  const list = readLocal<ProjectItem[]>(LOCAL_PROJECTS_KEY, PROJECTS_DATA);
  const idx = list.findIndex((p) => p.id === clean.id);
  const next = idx >= 0 ? list.map((p) => (p.id === clean.id ? clean : p)) : [clean, ...list];
  writeLocal(LOCAL_PROJECTS_KEY, next);
  return clean;
}

export async function removeProject(id: string): Promise<void> {
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error("Loyihani o'chirishda xatolik yuz berdi.");
    return;
  }
  const list = readLocal<ProjectItem[]>(LOCAL_PROJECTS_KEY, PROJECTS_DATA);
  writeLocal(
    LOCAL_PROJECTS_KEY,
    list.filter((p) => p.id !== id)
  );
}

// --- Bots ---
function mapRowToBot(row: Record<string, unknown>): BotItem {
  return {
    id: String(row.id),
    handle: String(row.handle || '@bot'),
    isSample: Boolean(row.is_sample),
    url: sanitizeUrl(String(row.url || 'https://t.me/'), 'https://t.me/'),
    name: {
      uz: String(row.name_uz || ''),
      en: String(row.name_en || row.name_uz || ''),
      ru: String(row.name_ru || row.name_uz || ''),
    },
    description: {
      uz: String(row.desc_uz || ''),
      en: String(row.desc_en || row.desc_uz || ''),
      ru: String(row.desc_ru || row.desc_uz || ''),
    },
    messages: Array.isArray(row.messages) ? (row.messages as BotItem['messages']) : [],
  };
}

export async function fetchBots(): Promise<BotItem[]> {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('bots')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && data && data.length > 0) {
      return data.map((r) => mapRowToBot(r as Record<string, unknown>));
    }
  }
  return readLocal<BotItem[]>(LOCAL_BOTS_KEY, BOTS_DATA);
}

export async function upsertBot(item: BotItem): Promise<BotItem> {
  const clean: BotItem = {
    ...item,
    url: sanitizeUrl(item.url, 'https://t.me/'),
  };

  if (supabase && isSupabaseConfigured) {
    const payload = {
      handle: clean.handle,
      is_sample: clean.isSample,
      url: clean.url,
      name_uz: clean.name.uz,
      name_en: clean.name.en || clean.name.uz,
      name_ru: clean.name.ru || clean.name.uz,
      desc_uz: clean.description.uz,
      desc_en: clean.description.en || clean.description.uz,
      desc_ru: clean.description.ru || clean.description.uz,
      messages: clean.messages,
    };

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      clean.id
    );
    const { data, error } = isUuid
      ? await supabase.from('bots').update(payload).eq('id', clean.id).select().single()
      : await supabase.from('bots').insert(payload).select().single();

    if (error || !data) throw new Error('Botni saqlashda xatolik yuz berdi.');
    return mapRowToBot(data as Record<string, unknown>);
  }

  const list = readLocal<BotItem[]>(LOCAL_BOTS_KEY, BOTS_DATA);
  const idx = list.findIndex((b) => b.id === clean.id);
  const next = idx >= 0 ? list.map((b) => (b.id === clean.id ? clean : b)) : [clean, ...list];
  writeLocal(LOCAL_BOTS_KEY, next);
  return clean;
}

export async function removeBot(id: string): Promise<void> {
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('bots').delete().eq('id', id);
    if (error) throw new Error("Botni o'chirishda xatolik yuz berdi.");
    return;
  }
  const list = readLocal<BotItem[]>(LOCAL_BOTS_KEY, BOTS_DATA);
  writeLocal(
    LOCAL_BOTS_KEY,
    list.filter((b) => b.id !== id)
  );
}

// --- Contact Messages ---
export async function submitMessage(payload: {
  name: string;
  email: string;
  body: string;
}): Promise<{ mode: 'supabase' | 'local' }> {
  const cleanName = payload.name.trim().slice(0, 100);
  const cleanEmail = payload.email.trim().slice(0, 160);
  const cleanBody = payload.body.trim().slice(0, 2000);

  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('messages').insert({
      name: cleanName,
      email: cleanEmail,
      body: cleanBody,
      is_read: false,
    });
    if (error) throw new Error('Xabar yuborishda xatolik yuz berdi.');
    return { mode: 'supabase' };
  }

  const existing = readLocal<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
  const next: ContactMessage[] = [
    {
      id: `msg-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      body: cleanBody,
      isRead: false,
      createdAt: new Date().toISOString(),
    },
    ...existing,
  ];
  writeLocal(LOCAL_MESSAGES_KEY, next);
  return { mode: 'local' };
}

export async function fetchMessages(): Promise<ContactMessage[]> {
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('messages')
      .select('id, name, email, body, is_read, created_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error("Xabarlarni o'qishda ruxsat yo'q yoki xatolik.");
    return (data || []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      body: String(row.body),
      isRead: Boolean(row.is_read),
      createdAt: String(row.created_at),
    }));
  }
  return readLocal<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
}

export async function markMessageRead(id: string, isRead: boolean): Promise<void> {
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('messages').update({ is_read: isRead }).eq('id', id);
    if (error) throw new Error('Xabar holatini yangilashda xatolik.');
    return;
  }
  const existing = readLocal<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
  writeLocal(
    LOCAL_MESSAGES_KEY,
    existing.map((m) => (m.id === id ? { ...m, isRead } : m))
  );
}

export async function deleteMessage(id: string): Promise<void> {
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase.from('messages').delete().eq('id', id);
    if (error) throw new Error("Xabarni o'chirishda xatolik.");
    return;
  }
  const existing = readLocal<ContactMessage[]>(LOCAL_MESSAGES_KEY, []);
  writeLocal(
    LOCAL_MESSAGES_KEY,
    existing.filter((m) => m.id !== id)
  );
}
