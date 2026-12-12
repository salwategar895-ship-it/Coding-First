import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';

const MULTI_PAGE_ROUTES = [
  { dir: 'profil', pageId: 'profil', title: 'Profil Singkat - Coding First Purwokerto' },
  { dir: 'profil-singkat', pageId: 'profil', title: 'Profil Singkat - Coding First Purwokerto' },
  { dir: 'visi-nilai', pageId: 'visi-misi', title: 'Visi, Misi & Nilai Utama - Coding First Purwokerto' },
  { dir: 'visi-misi', pageId: 'visi-misi', title: 'Visi, Misi & Nilai Utama - Coding First Purwokerto' },
  { dir: 'program', pageId: 'program', title: 'Program Kursus & Rincian Harga - Coding First Purwokerto' },
  { dir: 'pendekatan', pageId: 'pendekatan', title: 'Pendekatan Pembelajaran - Coding First Purwokerto' },
  { dir: 'layanan', pageId: 'layanan', title: 'Bentuk Layanan - Coding First Purwokerto' },
  { dir: 'keunggulan', pageId: 'keunggulan', title: 'Keunggulan & Outcomes - Coding First Purwokerto' },
  { dir: 'dokumentasi', pageId: 'dokumentasi', title: 'Dokumentasi & Galeri Nyata - Coding First Purwokerto' },
  { dir: 'kemitraan', pageId: 'kemitraan', title: 'Kolaborasi & Kemitraan - Coding First Purwokerto' },
  { dir: 'trial', pageId: 'trial', title: 'Daftar Free Trial Gratis - Coding First Purwokerto' },
  { dir: 'free-trial', pageId: 'trial', title: 'Daftar Free Trial Gratis - Coding First Purwokerto' },
  { dir: 'kontak', pageId: 'kontak', title: 'Komitmen & Kontak Resmi - Coding First Purwokerto' }
];

function copyStaticImagesPlugin() {
  return {
    name: 'copy-static-images',
    closeBundle() {
      const srcDir = resolve(__dirname, 'assets', 'images');
      const destDir = resolve(__dirname, 'dist', 'assets', 'images');
      if (fs.existsSync(srcDir)) {
        fs.cpSync(srcDir, destDir, { recursive: true });
      }

      // Generate dedicated HTML entrypoints for every multi-page route in dist/
      // so direct URL visits, refreshes, and static preview hosts work seamlessly.
      const baseHtmlPath = resolve(__dirname, 'dist', 'index.html');
      if (fs.existsSync(baseHtmlPath)) {
        const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
        for (const route of MULTI_PAGE_ROUTES) {
          const routeDir = resolve(__dirname, 'dist', route.dir);
          fs.mkdirSync(routeDir, { recursive: true });
          const updatedTitle = baseHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${route.title}</title>`);
          const routeHtml = /data-active-page=/.test(updatedTitle)
            ? updatedTitle.replace(/data-active-page="[^"]*"/, `data-active-page="${route.pageId}"`)
            : updatedTitle.replace(/<html([^>]*)>/, `<html$1 data-active-page="${route.pageId}">`);
          fs.writeFileSync(resolve(routeDir, 'index.html'), routeHtml, 'utf8');
        }
      }
    }
  };
}

export default defineConfig({
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  plugins: [copyStaticImagesPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
        adminLogin: resolve(__dirname, 'admin/login/index.html')
      }
    }
  }
});
