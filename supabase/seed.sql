-- ============================================================================
-- CODING FIRST PURWOKERTO - INITIAL CMS SEED DATA
-- ============================================================================
-- Run AFTER supabase/schema.sql in Supabase SQL Editor.
-- Populates all CMS tables with the existing website content verbatim.
-- ============================================================================

-- 1. Site Settings & Announcement Bar
INSERT INTO public.site_settings (
  id, site_title, announcement_pill, announcement_text,
  announcement_link_label, announcement_link_url, studio_badge_text
) VALUES (
  'default',
  'Coding First Purwokerto - Program Kursus & Rincian Harga | Coding, Robotik, Calistung, English',
  'Your Future Education',
  '🌟 <strong>Learning Today, Creating Tomorrow:</strong> Let''s Create the Future Together with Coding First Purwokerto!',
  'Klaim Free Trial Gratis →',
  '/trial',
  'Purwokerto'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Navigation Items (10 Navbar Links)
INSERT INTO public.navigation_items (label, href, display_order, is_active)
SELECT v.label, v.href, v.display_order, true
FROM (
  VALUES
    ('Beranda', '/', 1),
    ('Profil', '/profil', 2),
    ('Visi & Nilai', '/visi-nilai', 3),
    ('Program & Harga', '/program', 4),
    ('Pendekatan', '/pendekatan', 5),
    ('Layanan', '/layanan', 6),
    ('Keunggulan', '/keunggulan', 7),
    ('Dokumentasi', '/dokumentasi', 8),
    ('Kemitraan', '/kemitraan', 9),
    ('Kontak', '/kontak', 10)
) AS v(label, href, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.navigation_items);

-- 3. Hero Content
INSERT INTO public.hero_content (
  id, badge_text, mascot_pill_text, heading_prefix, heading_highlight, heading_suffix,
  tagline_image_url, tagline_caption, description,
  primary_cta_label, primary_cta_url, secondary_cta_label, secondary_cta_url,
  hero_image_url, bubble_title, bubble_subtitle, overlay_tag, overlay_caption, overlay_author,
  pillars_json
) VALUES (
  'default',
  'Coding First Purwokerto — Your Future Education',
  'Temui <strong>Fico</strong>, Maskot Resmi Kami!',
  'Learning Today, ',
  'Creating Tomorrow',
  '. Let’s Create the Future Together!',
  '/assets/images/tagline-your-future-education.png',
  'Slogan Resmi — Lembaga Pendidikan Masa Depan Anak',
  'Lembaga pendidikan teknologi, bahasa, kreativitas, dan keterampilan masa depan untuk anak di Purwokerto. Kami membimbing anak bertransformasi dari penikmat menjadi pencipta masa depan melalui metode belajar yang seru, bermakna, dan ramah anak.',
  '🎯 Coba Free Trial Gratis',
  '/trial',
  'Lihat Program & Harga →',
  '/program',
  '/assets/images/mascot/fico-excited-waving.jpg',
  'Halo Teman-teman! Aku Fico!',
  'Maskot Resmi Coding First',
  'Official Brand Mascot — Fico',
  '"Belajar coding, robotik, dan berkreasi teknologi jadi seru bersama Fico!"',
  '— Coding First Purwokerto',
  '[
    {"icon":"💻","bg_class":"bg-blue-soft","title":"Technology","subtitle":"Ramah Anak & Kontekstual"},
    {"icon":"🗣️","bg_class":"bg-orange-soft","title":"Language","subtitle":"Inggris, Jepang, Calistung"},
    {"icon":"🎨","bg_class":"bg-emerald-soft","title":"Creativity","subtitle":"Karya, Robot & Desain"},
    {"icon":"🚀","bg_class":"bg-amber-soft","title":"Future Skills","subtitle":"Logika & Problem Solving"}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 4. About Content (Profil Singkat)
INSERT INTO public.about_content (
  id, section_tag, heading, description, format_title, format_tags_json,
  pillars_json, target_title, targets_json
) VALUES (
  'default',
  'Profil Singkat',
  'Tentang Coding First Purwokerto',
  'Lembaga pendidikan yang mengembangkan keterampilan anak melalui coding, robotik, kreativitas digital, Bahasa Inggris, Bahasa Jepang, Calistung, dan keterampilan produktivitas digital.',
  'Format Pembelajaran Fleksibel:',
  '[
    "📅 Kelas Rutin Mingguan",
    "⭐ Program Khusus",
    "🛠️ Workshop Interaktif",
    "🏆 Event & Kompetisi",
    "🤝 Kolaborasi Mitra Edukasi"
  ]'::jsonb,
  '[
    {
      "icon":"💻","bg_class":"bg-blue-soft","num":"Pilar 01","title":"Technology",
      "description":"Teknologi yang ramah anak, diperkenalkan secara bertahap, kontekstual, dan mengutamakan logika daripada sekadar menghafal sintaks.",
      "features":["Visual Block Coding & Text Python Dasar","Microcontroller Micro:bit & Sensor Pintar","LEGO SPIKE Essential & SPIKE Prime"]
    },
    {
      "icon":"🗣️","bg_class":"bg-orange-soft","num":"Pilar 02","title":"Language",
      "description":"Membuka wawasan global dan keterampilan komunikasi aktif melalui penguasaan bahasa sejak dini dengan metode yang ceria.",
      "features":["Bahasa Inggris Komunikatif (Storytelling & Role-play)","Bahasa & Budaya Jepang untuk Pemula","Calistung (Membaca, Menulis, Berhitung Motorik)"]
    },
    {
      "icon":"🎨","bg_class":"bg-emerald-soft","num":"Pilar 03","title":"Creativity",
      "description":"Belajar melalui karya nyata (Learning by Creating). Anak diajak merancang, berimajinasi, dan mewujudkan ide mereka ke dalam medium digital.",
      "features":["Pembuatan Game, Cerita & Animasi Interaktif","Desain Visual Grafis & Video Presentasi","Proyek Tematik & Eksplorasi Digital Art"]
    },
    {
      "icon":"🚀","bg_class":"bg-amber-soft","num":"Pilar 04","title":"Future Skills",
      "description":"Mempersiapkan karakter dan kompetensi abad ke-21 agar anak memiliki daya adaptasi tinggi menghadapi masa depan.",
      "features":["Computational & Logical Thinking","Kolaborasi Tim & Komunikasi Solutif","Problem Solving, Evaluasi & Refleksi Kritis"]
    }
  ]'::jsonb,
  'Sasaran & Jangkauan Layanan Kami',
  '[
    {"icon":"👨‍👩‍👧‍👦","title":"Anak & Keluarga","description":"Kelas reguler mingguan, bimbingan privat/semi-privat, dan program terarah pengembangan bakat minat anak usia 3–18 tahun."},
    {"icon":"🏫","title":"Lembaga Pendidikan","description":"Program ekstrakurikuler sekolah, workshop guru & siswa, kurikulum tematik, serta kemitraan teknologi terpadu."},
    {"icon":"🏛️","title":"Komunitas & Institusi","description":"Event edukatif bersama, pelatihan keterampilan digital generasi muda, campaign literasi teknologi, dan program CSR khusus."}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 5. Vision & Mission Content
INSERT INTO public.vision_mission_content (
  id, section_tag, heading, description,
  vision_badge, vision_quote, vision_description,
  mission_badge, missions_json, values_heading
) VALUES (
  'default',
  'Visi, Misi & Nilai',
  'Arah Gerak & Nilai Utama Kami',
  'Pondasi filosofis Coding First dalam melayani peserta didik, orang tua, sekolah, dan mitra komunitas.',
  'Visi Utama',
  '"Merevolusi Pendidikan Indonesia."',
  'Membangun generasi baru yang merdeka berpikir, cakap teknologi, berwawasan global, dan berani menciptakan inovasi bagi kemajuan bangsa.',
  '6 Misi Kami',
  '[
    "Menjadi lembaga pendidikan masa depan yang tersebar di seluruh Indonesia.",
    "Menghadirkan pembelajaran teknologi, bahasa, dan kreativitas yang relevan dengan perkembangan zaman.",
    "Mengembangkan kemampuan berpikir logis, kritis, kreatif, komunikatif, dan kolaboratif.",
    "Menciptakan lingkungan belajar yang aman, ramah, menyenangkan, dan mendorong kepercayaan diri.",
    "Menyediakan program yang terstruktur, fleksibel, serta dapat disesuaikan dengan kebutuhan peserta dan mitra.",
    "Menghubungkan pembelajaran dengan kebutuhan masa depan dan wawasan global."
  ]'::jsonb,
  '6 Nilai Utama (Core Values)'
)
ON CONFLICT (id) DO NOTHING;

-- 6. Core Values (6 Items)
INSERT INTO public.core_values (icon, icon_bg_class, title, subtitle, description, display_order, is_active)
SELECT v.icon, v.icon_bg_class, v.title, v.subtitle, v.description, v.display_order, true
FROM (
  VALUES
    ('⚡', 'bg-orange-soft', 'Aktif', 'Berani Bereksplorasi', 'Mendorong peserta terlibat aktif, berani mencoba hal baru, gemar bertanya, dan tekun berkarya.', 1),
    ('🛡️', 'bg-blue-soft', 'Bertanggung Jawab', 'Proses yang Terpercaya', 'Menjalankan pembelajaran secara terarah, terstruktur, disiplin, dan bertanggung jawab penuh.', 2),
    ('🎯', 'bg-emerald-soft', 'Responsif', 'Tanggap terhadap Kebutuhan', 'Menyesuaikan pendekatan dan dukungan belajar dengan karakter peserta, orang tua, dan mitra.', 3),
    ('💬', 'bg-amber-soft', 'Komunikatif', 'Hubungan yang Kolaboratif', 'Membangun komunikasi yang jelas, ramah, hangat, transparan, dan terbuka dalam setiap proses belajar.', 4),
    ('🚀', 'bg-blue-soft', 'Inovatif', 'Terus Berkembang', 'Selalu memperbarui kurikulum dan pengalaman belajar agar relevan dengan dinamika teknologi dunia.', 5),
    ('🤝', 'bg-orange-soft', 'Inklusif', 'Ruang Belajar yang Aman', 'Menghargai setiap proses, perbedaan latar belakang, keragaman kemampuan, dan tahap perkembangan anak.', 6)
) AS v(icon, icon_bg_class, title, subtitle, description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.core_values);

-- 7. Programs & Pricing (6 Items)
INSERT INTO public.programs (
  title, slug, category_tag, category_tag_class, filter_category, icon, icon_bg_class,
  age_range, tagline_quote, description, price, price_display, session_info, duration,
  is_featured, popular_badge, image_url, doc_badge, doc_tagline, doc_title, doc_caption,
  endorsement_title, endorsement_chip, endorsement_quote, endorsement_image_url,
  levels_title, levels_json, benefits_json,
  wa_cta_label, wa_message, wa_btn_class, trial_cta_label, trial_identifier,
  display_order, is_active
) VALUES
(
  'Kelas Coding', 'kelas-coding', 'Teknologi & Komputasi', 'tag-blue', 'tech', '💻', 'bg-blue-soft',
  '🎯 Target Usia: 3 – 18 Tahun', NULL,
  '<strong>Tujuan:</strong> Mengembangkan kemampuan berpikir logis, kreatif, problem solving, dan keterampilan teknologi digital peserta didik melalui Game & Web Development serta Python.',
  300000, '300.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  true, '🔥 Paling Diminati',
  'assets/images/documentation/coding-scratch-practice.png',
  '📸 Dokumentasi Kelas Nyata', 'Praktik Langsung di Depan Laptop',
  'Praktik Langsung Coding & Scratch Game Development',
  '<strong>Aktivitas Nyata:</strong> Siswa mempraktikkan alur logika blok, debugging program, dan merancang game interaktif secara mandiri dengan bimbingan mentor ramah.',
  'Program Favorit Fico! 💻', 'Mascot Approved',
  '"Dari bikin game di Scratch & Minecraft sampai coding Python seru!"',
  'assets/images/mascot/fico-laptop-coding.jpg',
  '3 Level Pembelajaran:',
  '[
    {"badge":"Level 1","badge_class":"badge-lvl-1","title":"Coding Kids (Usia 3–6 Tahun):","description":"Belajar logika dan instruksi dasar lewat game interaktif di Code.org."},
    {"badge":"Level 2","badge_class":"badge-lvl-2","title":"Coding Explorer (Usia 7+ Tahun):","description":"Bikin game dan animasi sendiri di Scratch & Minecraft Education."},
    {"badge":"Level 3","badge_class":"badge-lvl-3","title":"Coding Pro (Usia 10+ Tahun):","description":"Belajar Python, Visual Studio Code, dan Roblox Scripting."}
  ]'::jsonb,
  '["🧠 Melatih Logika","💡 Meningkatkan Kreativitas","🧩 Problem Solving","🔍 Berpikir Kritis","🚀 Mengenal Teknologi Sejak Dini","⭐ Membangun Minat STEM"]'::jsonb,
  'Daftar Kelas Coding via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftarkan anak saya di Kelas Coding (Rp 300.000/4X Pertemuan). Mohon info jadwalnya.',
  'btn-energy', 'Coba Free Trial Kelas Ini', 'Kelas Coding (Scratch, Minecraft, Python)', 1, true
),
(
  'Kelas Robotik', 'kelas-robotik', 'Mekatronik & STEM', 'tag-orange', 'tech', '🤖', 'bg-orange-soft',
  '🎯 Target Usia: 3 – 15 Tahun', NULL,
  'Bangun dan program robotmu sendiri pakai LEGO Spike, Arduino, atau micro:bit! Ada proyek seru dan aplikatif pada tiap sesinya.',
  350000, '350.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  '3 Level Pembelajaran:',
  '[
    {"badge":"Level 1","badge_class":"badge-lvl-1","title":"Robotik Explorer:","description":"Kenal komponen robot, rakit robot sederhana, coding dasar, proyek robot bergerak."},
    {"badge":"Level 2","badge_class":"badge-lvl-2","title":"Robotik Builder:","description":"Rakit robot dengan sensor, coding lebih kompleks, kenal sensor & motor, robot line follower."},
    {"badge":"Level 3","badge_class":"badge-lvl-3","title":"Robotik Innovatif:","description":"Desain & modifikasi robot, coding advanced (Python/Block), integrasi sensor & IoT dasar pakai LEGO Spike, Arduino, micro:bit!"}
  ]'::jsonb,
  '["🧠 Melatih Logika","💡 Meningkatkan Kreativitas","🧩 Problem Solving","🔍 Berpikir Kritis","⚙️ Mekanika & Sensor","⭐ Membangun Minat STEM"]'::jsonb,
  'Daftar Kelas Robotik via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftar Kelas Robotik (Rp 350.000/4X Pertemuan). Mohon info jadwal dan ketersediaan kelas.',
  'btn-primary', 'Coba Free Trial Kelas Ini', 'Kelas Robotik (LEGO Spike, Micro:bit, Arduino)', 2, true
),
(
  'Kelas Calistung & Matematika', 'kelas-calistung-matematika', 'Fondasi & Matematika', 'tag-emerald', 'stem', '✏️', 'bg-emerald-soft',
  '🎯 Target Usia: 3 – 18 Tahun', '"Belajar Seru, Kreatif & Futuristik / Dari Main, Jadi Mahir, Jadi Inovator"',
  '<strong>Program Utama:</strong> Mengenal huruf & membaca dasar; Menulis huruf, kata & kalimat sederhana; Mengenal angka & berhitung; Latihan logika dan konsentrasi; Membaca lancar dan memahami bacaan.',
  450000, '450.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  '3 Level Pembelajaran:',
  '[
    {"badge":"Level 1","badge_class":"badge-lvl-1","title":"Calistung Class:","description":"Belajar membaca, menulis, berhitung, dan Bahasa Indonesia dengan metode menyenangkan."},
    {"badge":"Level 2","badge_class":"badge-lvl-2","title":"Math Fun (Usia 3–6 Tahun):","description":"Belajar angka, pola, logika lewat permainan aktif dan stimulasi visual yang menyenangkan."},
    {"badge":"Level 3","badge_class":"badge-lvl-3","title":"Math Challenge (Usia 6–18 Tahun):","description":"Matematika level internasional dengan Khan Academy, terstruktur, interaktif, menyiapkan anak jadi problem solver."}
  ]'::jsonb,
  '["🧠 Melatih Logika","💡 Meningkatkan Kreativitas","🧩 Problem Solving","✍️ Melatih Menulis","🔢 Melatih Berhitung Cepat","⭐ Membangun Minat STEM"]'::jsonb,
  'Daftar Calistung & Math via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftar Kelas Calistung & Matematika (Rp 450.000/4X Pertemuan).',
  'btn-primary', 'Coba Free Trial Kelas Ini', 'Kelas Calistung & Matematika (Math Fun & Challenge)', 3, true
),
(
  'Kelas English', 'kelas-english', 'Bahasa Internasional', 'tag-blue', 'lang', '🇬🇧', 'bg-blue-soft',
  '🎯 Target Usia: 3 – 18 Tahun', '"Let''s Learn English! / Speak, Learn, Grow"',
  'Membantu siswa mengembangkan kemampuan berbahasa Inggris secara aktif dan percaya diri dalam berbicara, mendengar, membaca, dan menulis untuk kebutuhan akademik maupun kehidupan sehari-hari (Speaking, Listening, Reading, Writing, Grammar).',
  300000, '300.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  '3 Level Pembelajaran:',
  '[
    {"badge":"Level 1","badge_class":"badge-lvl-1","title":"English Explorer (Usia 3–6 Tahun):","description":"Kenalkan bahasa Inggris sejak dini lewat lagu, roleplay, proyek cerita, dan permainan seru."},
    {"badge":"Level 2","badge_class":"badge-lvl-2","title":"English Ranger (Usia 6–12 Tahun):","description":"Tingkatkan kemampuan speaking, grammar, dan kepercayaan diri lewat proyek seru dan interaktif."},
    {"badge":"Level 3","badge_class":"badge-lvl-3","title":"English Expert (Usia 12–18 Tahun):","description":"Fokus pada speaking natural, academic writing, dan presentasi bahasa Inggris formal."}
  ]'::jsonb,
  '["🗣️ Melatih Speaking","📚 Memperkaya Vocabulary","✍️ Memahami Grammar & Writing","🌟 Kepercayaan Diri","🌏 Komunikasi Global"]'::jsonb,
  'Daftar Kelas English via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftar Kelas English (Rp 300.000/4X Pertemuan).',
  'btn-primary', 'Coba Free Trial Kelas Ini', 'Kelas English (Explorer, Ranger, Expert)', 4, true
),
(
  'Kelas Microsoft Office', 'kelas-microsoft-office', 'Produktivitas & Akademik', 'tag-amber', 'tech', '📊', 'bg-amber-soft',
  '🎯 Target Usia: 8 – 18 Tahun', NULL,
  'Belajar Word, Excel, dan PowerPoint dengan proyek nyata. Skill wajib dan fundamental untuk kebutuhan akademik sekolah serta masa depan karier.',
  300000, '300.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  '3 Modul Pembelajaran:',
  '[
    {"badge":"Modul 1","badge_class":"badge-lvl-1","title":"Microsoft Word:","description":"Pengenalan Word, membuat dokumen rapi, dasar layout, tabel dan gambar, output dokumen."},
    {"badge":"Modul 2","badge_class":"badge-lvl-2","title":"Microsoft PowerPoint:","description":"Membuat slide menarik, dasar layout visual, penggunaan chart infografis, teknik presentasi."},
    {"badge":"Modul 3","badge_class":"badge-lvl-3","title":"Microsoft Excel Essential:","description":"Excel & rumus dasar matematika, tabel dan grafik data, mengolah dan menganalisis data cepat."}
  ]'::jsonb,
  '["🎤 Melatih Presentasi & Speaking","🔍 Berpikir Kritis & Observasi","🎯 Melatih Ketelitian","📈 Mengolah Data Cepat","💡 Melatih Kreativitas"]'::jsonb,
  'Daftar Kelas Microsoft via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftar Kelas Microsoft Office (Rp 300.000/4X Pertemuan).',
  'btn-primary', 'Coba Free Trial Kelas Ini', 'Kelas Microsoft Office (Word, PowerPoint, Excel)', 5, true
),
(
  'Kelas Jurnalistik', 'kelas-jurnalistik', 'Komunikasi & Media', 'tag-orange', 'lang', '📰', 'bg-orange-soft',
  '🎯 Target Usia: 9 – 15 Tahun', '"Tulis Cerdas, Berita Berkualitas / Jadi Penulis Hebat, Jurnalis Muda Inspiratif"',
  'Belajar menulis berita, wawancara, public speaking, reportase, dan membuat konten jurnalistik kreatif untuk melatih komunikasi dan rasa percaya diri anak.',
  300000, '300.000', 'Per 4X Pertemuan', '⏱ 60 Menit / Sesi',
  false, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
  '3 Level Pembelajaran:',
  '[
    {"badge":"Level 1","badge_class":"badge-lvl-1","title":"Junior Reporter (Usia 9–12 Tahun):","description":"Pengenalan dunia jurnalistik, menulis berita sederhana, observasi & mencari ide, bahasa jurnalistik dasar."},
    {"badge":"Level 2","badge_class":"badge-lvl-2","title":"News Writer & Interview (Usia 12–15 Tahun):","description":"Teknik wawancara efektif, menulis berita feature, reportase & liputan acara, public speaking dasar."},
    {"badge":"Level 3","badge_class":"badge-lvl-3","title":"Content Journalist (Usia 13–15 Tahun):","description":"Membuat konten jurnalistik, penulisan opini & editorial, produksi konten, editing dasar."}
  ]'::jsonb,
  '["🎤 Melatih Public Speaking","🧠 Berpikir Praktis & Kritis","👁️ Melatih Observasi","🗣️ Melatih Berbicara Percaya Diri","💡 Melatih Kreativitas Konten"]'::jsonb,
  'Daftar Kelas Jurnalistik via WA',
  'Halo Admin Coding First Purwokerto, saya ingin mendaftar Kelas Jurnalistik (Rp 300.000/4X Pertemuan).',
  'btn-primary', 'Coba Free Trial Kelas Ini', 'Kelas Jurnalistik (Junior Reporter, News Writer)', 6, true
)
ON CONFLICT (slug) DO NOTHING;

-- 8. Services (Section 05: 8 Bentuk Layanan)
INSERT INTO public.services (category_label, category_class, title, description, display_order, is_active)
SELECT v.category_label, v.category_class, v.title, v.description, v.display_order, true
FROM (
  VALUES
    ('Rutin', 'cat-blue', 'Kelas Reguler', 'Pertemuan mingguan terjadwal dengan kurikulum berjenjang, target kompetensi bertahap, dan laporan berkala kepada orang tua.', 1),
    ('Institusi', 'cat-orange', 'Ekstrakurikuler', 'Program teknologi & bahasa terstruktur yang terintegrasi secara resmi dengan kalender akademik sekolah mitra.', 2),
    ('Seasonal', 'cat-emerald', 'Holiday Program', 'Kelas liburan intensif seru bertema eksplorasi teknologi, desain game, AI art, coding robotics, dan entrepreneurship cilik.', 3),
    ('Global', 'cat-amber', 'International Collaboration', 'Program online cultural exchange, kolaborasi proyek global, dan latihan komunikasi lintas budaya dengan mitra luar negeri.', 4),
    ('Personal', 'cat-blue', 'Private & Semi-Private', 'Pendampingan personal 1-on-1 atau kelompok kecil keluarga dengan jadwal fleksibel dan kurikulum yang disesuaikan minat khusus.', 5),
    ('Pengenalan', 'cat-orange', 'Workshop & Trial Class', 'Sesi uji coba singkat dan interaktif bagi pemula untuk mengenali bakat dan minat anak sebelum bergabung di kelas reguler.', 6),
    ('Showcase', 'cat-emerald', 'Event & Competition', 'Fasilitasi pameran karya cipta siswa, olimpiade sains, kompetisi robotik, dan unjuk bakat kreatif tahunan.', 7),
    ('Custom', 'cat-amber', 'Program Khusus Mitra', 'Penyusunan modul pelatihan custom untuk CSR perusahaan, dinas pemerintah, komunitas anak, dan organisasi sosial.', 8)
) AS v(category_label, category_class, title, description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.services);

-- 9. Gallery & Documentation (Section 07: 4 Cards)
INSERT INTO public.gallery (
  title, category, badge_label, badge_class, description, image_url, lightbox_title, lightbox_description, display_order, is_active
)
SELECT v.title, v.category, v.badge_label, v.badge_class, v.description, v.image_url, v.lightbox_title, v.lightbox_description, v.display_order, true
FROM (
  VALUES
    (
      'Hands-on Scratch & Logika Algoritma', 'Coding', '💻 Kelas Coding', 'badge-cat-blue',
      'Siswa mempraktikkan computational thinking secara visual dan terstruktur, menyusun logika game interaktif mereka sendiri di laptop.',
      'assets/images/documentation/coding-scratch-practice.png',
      'Praktik Coding & Game Scratch Interaktif',
      'Siswa kelas coding antusias menyusun blok logika algoritma di laptop mereka masing-masing, menciptakan game edukasi yang fungsional dan kreatif.',
      1
    ),
    (
      'Interaksi Mentor Humanis & Sabar', 'Mentoring', '🤝 Pendampingan 1-on-1', 'badge-cat-green',
      'Mentor memastikan setiap siswa merasa aman bertanya, mengeksplorasi solusi mandiri, dan bertumbuh sesuai ritme kognitifnya.',
      'assets/images/documentation/mentor-student-interaction.jpg',
      'Pendampingan Mentor yang Ramah & Humanis',
      'Mentor Coding First mendampingi setiap anak secara sabar dan personal, memastikan setiap kebingungan terjawab dengan metode belajar yang menyenangkan.',
      2
    ),
    (
      'Bootcamp Selebgram Cilik & Sertifikasi', 'Event', '🏆 Bootcamp & Event', 'badge-cat-orange',
      'Momen membanggakan penyerahan sertifikat resmi portofolio setelah anak-anak menyelesaikan pelatihan intensif dan presentasi karya.',
      'assets/images/documentation/bootcamp-selebgram-cilik.jpg',
      'Wisuda Bootcamp Selebgram Cilik & Sertifikasi',
      'Kebanggaan peserta bootcamp saat menerima sertifikat kelulusan resmi Coding First setelah menyelesaikan serangkaian proyek kreatif dan presentasi.',
      3
    ),
    (
      'Showcase & Kolaborasi Karya Digital', 'Showcase', '🚀 Kolaborasi Tim', 'badge-cat-amber',
      'Mengasah keterampilan komunikasi publik, kerja sama tim, dan kepuasan menciptakan inovasi teknologi yang nyata.',
      'assets/images/documentation/creative-students-showcase.jpg',
      'Kolaborasi Tim & Showcase Karya Siswa',
      'Anak-anak belajar bekerja dalam kelompok, berdiskusi, merayakan karya teknologi bersama teman, dan mengasah keterampilan masa depan.',
      4
    )
) AS v(title, category, badge_label, badge_class, description, image_url, lightbox_title, lightbox_description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.gallery);

-- 10. Contact Information
INSERT INTO public.contact_information (
  id, section_tag, heading, lead_text, address,
  whatsapp_number, whatsapp_display, email, instagram_handle, instagram_url,
  google_maps_url, direct_wa_title, direct_wa_desc
) VALUES (
  'default',
  'Komitmen & Kontak',
  'Kunjungi Studio Kami di Purwokerto',
  'Pintu Coding First Purwokerto selalu terbuka bagi anak-anak dan orang tua. Mari bersama mempersiapkan masa depan digital yang cerah.',
  'Gg. Banowati No. 6B, Jatiwinangun, Purwokerto Lor, Purwokerto Timur, Kabupaten Banyumas, Jawa Tengah 53114',
  '6287769678988',
  '0877-6967-8988',
  'codingfirst.id@gmail.com',
  '@coding.first',
  'https://instagram.com/coding.first',
  '',
  'Konsultasi Program Gratis',
  'Tim akademik kami siap berdiskusi mengenai minat belajar anak dan kebutuhan kemitraan sekolah.'
)
ON CONFLICT (id) DO NOTHING;

-- 11. Footer Content
INSERT INTO public.footer_content (
  id, sub_brand, tagline, mascot_title, mascot_subtitle, copyright_text,
  program_links_json, info_links_json, legal_links_json
) VALUES (
  'default',
  'Purwokerto — Your Future Education',
  '"Learning Today, Creating Tomorrow. Let’s Create the Future Together." Lembaga pendidikan teknologi, bahasa, kreativitas, dan keterampilan masa depan untuk anak.',
  'Fico — Maskot Resmi 🐘',
  'Sahabat Belajar Teknologi & Kreativitas',
  '© 2026 Coding First Purwokerto. Seluruh Hak Cipta Dilindungi Undang-Undang. Your Future Education.',
  '[
    {"label":"1. Kelas Coding (Rp 300k)","href":"/program"},
    {"label":"2. Kelas Robotik (Rp 350k)","href":"/program"},
    {"label":"3. Calistung & Math (Rp 450k)","href":"/program"},
    {"label":"4. Kelas English (Rp 300k)","href":"/program"},
    {"label":"5. Microsoft Office (Rp 300k)","href":"/program"},
    {"label":"6. Kelas Jurnalistik (Rp 300k)","href":"/program"}
  ]'::jsonb,
  '[
    {"label":"Profil & 4 Pilar Utama","href":"/profil"},
    {"label":"Visi, Misi & 6 Nilai","href":"/visi-nilai"},
    {"label":"5 Tahap Alur Belajar","href":"/pendekatan"},
    {"label":"8 Bentuk Layanan","href":"/layanan"},
    {"label":"Keunggulan & Outcomes","href":"/keunggulan"},
    {"label":"Galeri & Dokumentasi Nyata","href":"/dokumentasi"},
    {"label":"Alur Kemitraan Sekolah","href":"/kemitraan"}
  ]'::jsonb,
  '[
    {"label":"Beranda","href":"/"},
    {"label":"Profil","href":"/profil"},
    {"label":"Program & Harga","href":"/program"},
    {"label":"Dokumentasi","href":"/dokumentasi"},
    {"label":"Kontak","href":"/kontak"}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
