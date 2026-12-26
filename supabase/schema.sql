-- Mirziyo OS — Supabase Schema & Row Level Security (RLS)
--
-- IMPORTANT SETUP STEPS:
-- 1. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    TURN OFF "Allow new users to sign up" (disable public registration).
-- 2. Manually create ONE admin user in Authentication -> Users -> Add user.
-- 3. Copy that admin user's UUID and insert it into `admin_users` below:
--    INSERT INTO public.admin_users (user_id) VALUES ('<ADMIN_USER_UUID>');
-- 4. Never expose the `service_role` key in frontend code or Vercel VITE_* vars.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Single-admin allowlist table (no public read/write)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read own membership"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Helper check: is current authenticated user the registered admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

-- 1. Projects (public read, admin write)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('web', 'ui', 'tools')),
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT NOT NULL DEFAULT '',
  title_uz TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ru TEXT NOT NULL,
  short_desc_uz TEXT NOT NULL,
  short_desc_en TEXT NOT NULL,
  short_desc_ru TEXT NOT NULL,
  full_desc_uz TEXT NOT NULL DEFAULT '',
  full_desc_en TEXT NOT NULL DEFAULT '',
  full_desc_ru TEXT NOT NULL DEFAULT '',
  technologies TEXT[] NOT NULL DEFAULT '{}',
  live_url TEXT NOT NULL DEFAULT '',
  repo_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admin can insert projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update projects"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete projects"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 2. Bots (public read, admin write)
CREATE TABLE IF NOT EXISTS public.bots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  handle TEXT NOT NULL,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  url TEXT NOT NULL DEFAULT 'https://t.me/',
  name_uz TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  desc_uz TEXT NOT NULL DEFAULT '',
  desc_en TEXT NOT NULL DEFAULT '',
  desc_ru TEXT NOT NULL DEFAULT '',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read bots"
  ON public.bots FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admin can insert bots"
  ON public.bots FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can update bots"
  ON public.bots FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can delete bots"
  ON public.bots FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. Contact Messages (guests can ONLY insert valid messages; ONLY admin can read/update/delete)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 160 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 5 AND 2000),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can submit contact messages"
  ON public.messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    is_read = FALSE
    AND char_length(name) BETWEEN 2 AND 100
    AND char_length(body) BETWEEN 5 AND 2000
  );

CREATE POLICY "Only admin can read messages"
  ON public.messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Only admin can update messages"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Only admin can delete messages"
  ON public.messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Site Settings (single row id = 1: photo URL, logo text; public read, admin write)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  photo_url TEXT NOT NULL DEFAULT '',
  brand_logo TEXT NOT NULL DEFAULT 'Mirziyo OS',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.site_settings (id, photo_url, brand_logo)
VALUES (1, '', 'Mirziyo OS')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admin can update site settings"
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin can insert site settings"
  ON public.site_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());
