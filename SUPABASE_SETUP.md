# Supabase CMS Setup Guide — Coding First Purwokerto

## 1. Jalankan Schema & Seed Database di Supabase
1. Buka Supabase Dashboard proyek Anda -> **SQL Editor** -> **New query**.
2. Salin dan jalankan seluruh isi [supabase/schema.sql](supabase/schema.sql).
   - Membuat tabel CMS (`site_settings`, `navigation_items`, `hero_content`, `about_content`, `vision_mission_content`, `core_values`, `programs`, `services`, `gallery`, `contact_information`, `footer_content`, `admin_users`).
   - Mengaktifkan Row Level Security (RLS) pada seluruh tabel (publik hanya memiliki akses baca `SELECT` ke konten aktif, sedangkan operasi tulis hanya diizinkan untuk admin terdaftar melalui `public.is_admin()`).
   - Membuat Storage bucket `cms-media` (publik baca, admin-only upload/update/delete, validasi MIME gambar & batas 5 MB).
3. Salin dan jalankan seluruh isi [supabase/seed.sql](supabase/seed.sql) untuk mengisi seluruh konten website yang ada saat ini ke Supabase.

## 2. Daftarkan Akun Administrator
1. Buka Supabase Dashboard -> **Authentication** -> **Users** -> **Add user** (buat akun email & password admin).
2. Jalankan SQL berikut di **SQL Editor** (ganti email sesuai akun yang dibuat):
```sql
INSERT INTO public.admin_users (email, full_name, role, is_active)
VALUES ('admin@codingfirst.id', 'Admin Coding First', 'superadmin', true)
ON CONFLICT (email) DO UPDATE SET is_active = true;
```

## 3. Konfigurasi Environment Variables
1. Salin `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
2. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (dari Supabase Dashboard -> **Project Settings -> API**).
3. **Penting:** Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` di `.env` frontend atau file kode browser mana pun.

## 4. Menjalankan Website & Admin Dashboard
### Opsi A: Vite Dev Server (Direkomendasikan)
```bash
npm install
npm run dev
```
- Website publik: `http://localhost:5173/`
- Admin Login: `http://localhost:5173/admin/login/`
- Admin Dashboard (terproteksi): `http://localhost:5173/admin/`

### Opsi B: Static Server (`npx serve .`)
```bash
npm run sync-env
npx serve .
```
- Website publik: `http://localhost:3000/`
- Admin Login: `http://localhost:3000/admin/login/`
- Admin Dashboard: `http://localhost:3000/admin/`

### Build Production
```bash
npm run build
```
Output produksi berada di folder `dist/`.
