/**
 * ============================================================================
 * CODING FIRST PURWOKERTO - SHARED SUPABASE CLIENT & SECURITY HELPERS
 * ============================================================================
 * Reads ONLY safe public environment variables (URL + Anon Key).
 * NEVER stores or exposes SUPABASE_SERVICE_ROLE_KEY in frontend code.
 * Supports both Vite (import.meta.env) and static hosting (supabase-env.js).
 * ============================================================================
 */

export const CMS_MEDIA_BUCKET = 'cms-media';
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

let cachedClient = null;
let cachedEnvLoaded = false;

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const v = value.trim();
  return (
    !v ||
    v.includes('your-project-ref') ||
    v.includes('your-supabase-anon-key') ||
    v === 'undefined' ||
    v === 'null'
  );
}

async function ensureStaticEnvLoaded() {
  if (cachedEnvLoaded || typeof window === 'undefined') return;
  cachedEnvLoaded = true;
  if (window.__SUPABASE_ENV__) return;

  // Check meta tags if injected by hosting platform
  const metaUrl = document.querySelector('meta[name="supabase-url"]')?.getAttribute('content');
  const metaKey = document.querySelector('meta[name="supabase-anon-key"]')?.getAttribute('content');
  if (metaUrl && metaKey) {
    window.__SUPABASE_ENV__ = { SUPABASE_URL: metaUrl, SUPABASE_ANON_KEY: metaKey };
    return;
  }

  // Optional static env file generated via `npm run sync-env` for `npx serve .`
  try {
    const res = await fetch('/assets/js/supabase-env.js', { cache: 'no-store' });
    if (res.ok) {
      const code = await res.text();
      if (code.includes('window.__SUPABASE_ENV__')) {
        const fn = new Function(code);
        fn();
      }
    }
  } catch {
    // Ignore when running without static env file
  }
}

export async function getSupabaseConfig() {
  let env = {};
  try {
    env = import.meta.env || {};
  } catch {
    env = {};
  }

  let url = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '';
  let anonKey = env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (isPlaceholder(url) || isPlaceholder(anonKey)) {
    await ensureStaticEnvLoaded();
    const winEnv = (typeof window !== 'undefined' && window.__SUPABASE_ENV__) || {};
    url = url && !isPlaceholder(url) ? url : (winEnv.SUPABASE_URL || '');
    anonKey = anonKey && !isPlaceholder(anonKey) ? anonKey : (winEnv.SUPABASE_ANON_KEY || '');
  }

  const configured = !isPlaceholder(url) && !isPlaceholder(anonKey);
  return {
    url: configured ? url.trim() : '',
    anonKey: configured ? anonKey.trim() : '',
    configured
  };
}

async function loadCreateClient() {
  if (typeof window !== 'undefined' && window.supabase?.createClient) {
    return window.supabase.createClient;
  }
  try {
    const mod = await import('@supabase/supabase-js');
    if (mod?.createClient) return mod.createClient;
  } catch {
    // Fallback for plain static serving without a bundler (`npx serve .`)
  }
  const cdnUrl = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const cdnMod = await import(/* @vite-ignore */ cdnUrl);
  return cdnMod.createClient;
}

export async function getSupabaseClient() {
  if (cachedClient) return cachedClient;

  const { url, anonKey, configured } = await getSupabaseConfig();
  if (!configured) return null;

  const createClient = await loadCreateClient();
  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  return cachedClient;
}

/**
 * Verifies both Supabase Auth session AND membership in public.admin_users.
 * Ensures non-admin authenticated accounts cannot access the Admin Dashboard.
 */
export async function verifyAdminAccess(client) {
  if (!client) {
    return { authorized: false, session: null, adminProfile: null, reason: 'not_configured' };
  }

  const { data: sessionData, error: sessionErr } = await client.auth.getSession();
  if (sessionErr || !sessionData?.session?.user) {
    return { authorized: false, session: null, adminProfile: null, reason: 'unauthenticated' };
  }

  const session = sessionData.session;
  const user = session.user;

  const { data: adminRows, error: adminErr } = await client
    .from('admin_users')
    .select('id, user_id, email, full_name, role, is_active')
    .eq('is_active', true)
    .limit(5);

  if (adminErr || !adminRows || adminRows.length === 0) {
    return { authorized: false, session, adminProfile: null, reason: 'unauthorized' };
  }

  const userEmail = (user.email || '').toLowerCase();
  const matched = adminRows.find(
    (row) => row.user_id === user.id || (row.email || '').toLowerCase() === userEmail
  );

  if (!matched) {
    return { authorized: false, session, adminProfile: null, reason: 'unauthorized' };
  }

  // Link user_id automatically if the row was pre-seeded by email only
  if (!matched.user_id && user.id) {
    await client
      .from('admin_users')
      .update({ user_id: user.id })
      .eq('id', matched.id);
  }

  return { authorized: true, session, adminProfile: matched, reason: 'ok' };
}

/**
 * Validates and uploads an image file to the Supabase Storage `cms-media` bucket.
 */
export async function uploadCmsImage(client, file, folder = 'general') {
  if (!client) throw new Error('Supabase belum dikonfigurasi.');
  if (!file) throw new Error('Tidak ada file gambar yang dipilih.');

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Ukuran gambar melebihi batas maksimal 5 MB.');
  }

  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '');
  const uniqueName = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(CMS_MEDIA_BUCKET)
    .upload(uniqueName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah gambar: ${uploadError.message}`);
  }

  const { data } = client.storage.from(CMS_MEDIA_BUCKET).getPublicUrl(uniqueName);
  return {
    path: uniqueName,
    publicUrl: data.publicUrl
  };
}

/**
 * Removes an image from Supabase Storage `cms-media` if the URL points to our bucket.
 */
export async function removeCmsImage(client, publicUrlOrPath) {
  if (!client || !publicUrlOrPath) return false;

  let storagePath = '';
  const marker = `/storage/v1/object/public/${CMS_MEDIA_BUCKET}/`;
  const idx = publicUrlOrPath.indexOf(marker);
  if (idx !== -1) {
    storagePath = decodeURIComponent(publicUrlOrPath.slice(idx + marker.length).split('?')[0]);
  } else if (!publicUrlOrPath.startsWith('http') && !publicUrlOrPath.startsWith('assets/')) {
    storagePath = publicUrlOrPath;
  }

  if (!storagePath) return false;

  const { error } = await client.storage.from(CMS_MEDIA_BUCKET).remove([storagePath]);
  return !error;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(url, fallback = '#') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('assets/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return fallback;
}
