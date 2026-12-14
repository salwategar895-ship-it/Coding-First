-- ============================================================================
-- CODING FIRST PURWOKERTO - SUPABASE CMS DATABASE SCHEMA, RLS & STORAGE
-- ============================================================================
-- Run this script in Supabase SQL Editor (Dashboard -> SQL Editor -> New Query).
-- Then run supabase/seed.sql to populate initial website content.
-- Finally, add your admin user(s) to public.admin_users (see bottom comments).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper trigger for automatic updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 0. Authorized Admin Users Table & RLS Helper Function
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'admin',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.is_active = true
      AND (
        au.user_id = auth.uid()
        OR lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins or self can read admin_users" ON public.admin_users;
CREATE POLICY "Admins or self can read admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Only admins can manage admin_users" ON public.admin_users;
CREATE POLICY "Only admins can manage admin_users"
  ON public.admin_users
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 1. Site Settings & Top Announcement Bar
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  site_title text NOT NULL,
  announcement_pill text NOT NULL,
  announcement_text text NOT NULL,
  announcement_link_label text NOT NULL,
  announcement_link_url text NOT NULL,
  studio_badge_text text NOT NULL DEFAULT 'Purwokerto',
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read site_settings" ON public.site_settings;
CREATE POLICY "Public can read site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage site_settings" ON public.site_settings;
CREATE POLICY "Admins can manage site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. Navigation Items (Navbar)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  href text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_navigation_items_updated_at ON public.navigation_items;
CREATE TRIGGER trg_navigation_items_updated_at
  BEFORE UPDATE ON public.navigation_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active navigation_items" ON public.navigation_items;
CREATE POLICY "Public can read active navigation_items"
  ON public.navigation_items FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage navigation_items" ON public.navigation_items;
CREATE POLICY "Admins can manage navigation_items"
  ON public.navigation_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. Hero Content
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hero_content (
  id text PRIMARY KEY DEFAULT 'default',
  badge_text text NOT NULL,
  mascot_pill_text text NOT NULL,
  heading_prefix text NOT NULL,
  heading_highlight text NOT NULL,
  heading_suffix text NOT NULL,
  tagline_image_url text NOT NULL,
  tagline_caption text NOT NULL,
  description text NOT NULL,
  primary_cta_label text NOT NULL,
  primary_cta_url text NOT NULL,
  secondary_cta_label text NOT NULL,
  secondary_cta_url text NOT NULL,
  hero_image_url text NOT NULL,
  bubble_title text NOT NULL,
  bubble_subtitle text NOT NULL,
  overlay_tag text NOT NULL,
  overlay_caption text NOT NULL,
  overlay_author text NOT NULL,
  pillars_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_hero_content_updated_at ON public.hero_content;
CREATE TRIGGER trg_hero_content_updated_at
  BEFORE UPDATE ON public.hero_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.hero_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read hero_content" ON public.hero_content;
CREATE POLICY "Public can read hero_content"
  ON public.hero_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage hero_content" ON public.hero_content;
CREATE POLICY "Admins can manage hero_content"
  ON public.hero_content FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. About Content (Section 01: Profil Singkat)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.about_content (
  id text PRIMARY KEY DEFAULT 'default',
  section_tag text NOT NULL,
  heading text NOT NULL,
  description text NOT NULL,
  format_title text NOT NULL,
  format_tags_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  pillars_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  target_title text NOT NULL,
  targets_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_about_content_updated_at ON public.about_content;
CREATE TRIGGER trg_about_content_updated_at
  BEFORE UPDATE ON public.about_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.about_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read about_content" ON public.about_content;
CREATE POLICY "Public can read about_content"
  ON public.about_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage about_content" ON public.about_content;
CREATE POLICY "Admins can manage about_content"
  ON public.about_content FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Vision & Mission Content + Core Values (Section 02)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vision_mission_content (
  id text PRIMARY KEY DEFAULT 'default',
  section_tag text NOT NULL,
  heading text NOT NULL,
  description text NOT NULL,
  vision_badge text NOT NULL,
  vision_quote text NOT NULL,
  vision_description text NOT NULL,
  mission_badge text NOT NULL,
  missions_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  values_heading text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_vision_mission_content_updated_at ON public.vision_mission_content;
CREATE TRIGGER trg_vision_mission_content_updated_at
  BEFORE UPDATE ON public.vision_mission_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.vision_mission_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read vision_mission_content" ON public.vision_mission_content;
CREATE POLICY "Public can read vision_mission_content"
  ON public.vision_mission_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage vision_mission_content" ON public.vision_mission_content;
CREATE POLICY "Admins can manage vision_mission_content"
  ON public.vision_mission_content FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.core_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT '⚡',
  icon_bg_class text NOT NULL DEFAULT 'bg-orange-soft',
  title text NOT NULL,
  subtitle text NOT NULL,
  description text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_core_values_updated_at ON public.core_values;
CREATE TRIGGER trg_core_values_updated_at
  BEFORE UPDATE ON public.core_values
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.core_values ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active core_values" ON public.core_values;
CREATE POLICY "Public can read active core_values"
  ON public.core_values FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage core_values" ON public.core_values;
CREATE POLICY "Admins can manage core_values"
  ON public.core_values FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Programs & Pricing (Section 03)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category_tag text NOT NULL,
  category_tag_class text NOT NULL DEFAULT 'tag-blue',
  filter_category text NOT NULL DEFAULT 'tech',
  icon text NOT NULL DEFAULT '💻',
  icon_bg_class text NOT NULL DEFAULT 'bg-blue-soft',
  age_range text NOT NULL,
  tagline_quote text,
  description text NOT NULL,
  price integer NOT NULL DEFAULT 300000,
  price_display text NOT NULL DEFAULT '300.000',
  session_info text NOT NULL DEFAULT 'Per 4X Pertemuan',
  duration text NOT NULL DEFAULT '60 Menit / Sesi',
  is_featured boolean NOT NULL DEFAULT false,
  popular_badge text,
  image_url text,
  doc_badge text,
  doc_tagline text,
  doc_title text,
  doc_caption text,
  endorsement_title text,
  endorsement_chip text,
  endorsement_quote text,
  endorsement_image_url text,
  levels_title text NOT NULL DEFAULT '3 Level Pembelajaran:',
  levels_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  benefits_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  wa_cta_label text NOT NULL,
  wa_message text NOT NULL,
  wa_btn_class text NOT NULL DEFAULT 'btn-primary',
  trial_cta_label text NOT NULL DEFAULT 'Coba Free Trial Kelas Ini',
  trial_identifier text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_programs_updated_at ON public.programs;
CREATE TRIGGER trg_programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active programs" ON public.programs;
CREATE POLICY "Public can read active programs"
  ON public.programs FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage programs" ON public.programs;
CREATE POLICY "Admins can manage programs"
  ON public.programs FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Services (Section 05: Bentuk Layanan)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_label text NOT NULL,
  category_class text NOT NULL DEFAULT 'cat-blue',
  title text NOT NULL,
  description text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage services" ON public.services;
CREATE POLICY "Admins can manage services"
  ON public.services FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Gallery & Documentation (Section 07)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  badge_label text NOT NULL,
  badge_class text NOT NULL DEFAULT 'badge-cat-blue',
  description text NOT NULL,
  image_url text NOT NULL,
  lightbox_title text NOT NULL,
  lightbox_description text NOT NULL,
  display_order integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_gallery_updated_at ON public.gallery;
CREATE TRIGGER trg_gallery_updated_at
  BEFORE UPDATE ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active gallery" ON public.gallery;
CREATE POLICY "Public can read active gallery"
  ON public.gallery FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage gallery" ON public.gallery;
CREATE POLICY "Admins can manage gallery"
  ON public.gallery FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. Contact Information (Section 10 & WhatsApp/Email Integrations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_information (
  id text PRIMARY KEY DEFAULT 'default',
  section_tag text NOT NULL,
  heading text NOT NULL,
  lead_text text NOT NULL,
  address text NOT NULL,
  whatsapp_number text NOT NULL,
  whatsapp_display text NOT NULL,
  email text NOT NULL,
  instagram_handle text NOT NULL,
  instagram_url text NOT NULL,
  google_maps_url text DEFAULT '',
  direct_wa_title text NOT NULL,
  direct_wa_desc text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_contact_information_updated_at ON public.contact_information;
CREATE TRIGGER trg_contact_information_updated_at
  BEFORE UPDATE ON public.contact_information
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.contact_information ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read contact_information" ON public.contact_information;
CREATE POLICY "Public can read contact_information"
  ON public.contact_information FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage contact_information" ON public.contact_information;
CREATE POLICY "Admins can manage contact_information"
  ON public.contact_information FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. Footer Content
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.footer_content (
  id text PRIMARY KEY DEFAULT 'default',
  sub_brand text NOT NULL,
  tagline text NOT NULL,
  mascot_title text NOT NULL,
  mascot_subtitle text NOT NULL,
  copyright_text text NOT NULL,
  program_links_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  info_links_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  legal_links_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_footer_content_updated_at ON public.footer_content;
CREATE TRIGGER trg_footer_content_updated_at
  BEFORE UPDATE ON public.footer_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.footer_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read footer_content" ON public.footer_content;
CREATE POLICY "Public can read footer_content"
  ON public.footer_content FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage footer_content" ON public.footer_content;
CREATE POLICY "Admins can manage footer_content"
  ON public.footer_content FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. Supabase Storage Bucket for Admin Uploaded Images (cms-media)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cms-media',
  'cms-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view cms-media" ON storage.objects;
CREATE POLICY "Public can view cms-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'cms-media');

DROP POLICY IF EXISTS "Admins can upload cms-media" ON storage.objects;
CREATE POLICY "Admins can upload cms-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'cms-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update cms-media" ON storage.objects;
CREATE POLICY "Admins can update cms-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'cms-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'cms-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete cms-media" ON storage.objects;
CREATE POLICY "Admins can delete cms-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'cms-media' AND public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. Data API Privileges (ensure anon & authenticated can access via PostgREST)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON TABLE
  public.site_settings,
  public.navigation_items,
  public.hero_content,
  public.about_content,
  public.vision_mission_content,
  public.core_values,
  public.programs,
  public.services,
  public.gallery,
  public.contact_information,
  public.footer_content
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.admin_users,
  public.site_settings,
  public.navigation_items,
  public.hero_content,
  public.about_content,
  public.vision_mission_content,
  public.core_values,
  public.programs,
  public.services,
  public.gallery,
  public.contact_information,
  public.footer_content
TO authenticated;

-- ============================================================================
-- BOOTSTRAP YOUR FIRST ADMIN USER:
-- 1. Create a user in Supabase Dashboard -> Authentication -> Users -> Add User
-- 2. Run this SQL (replace with your admin email):
--    INSERT INTO public.admin_users (email, full_name, role, is_active)
--    VALUES ('admin@codingfirst.id', 'Admin Coding First', 'superadmin', true)
--    ON CONFLICT (email) DO UPDATE SET is_active = true;
-- ============================================================================
