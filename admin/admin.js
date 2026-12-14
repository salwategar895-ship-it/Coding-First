/**
 * ============================================================================
 * CODING FIRST PURWOKERTO - ADMIN CMS DASHBOARD CONTROLLER
 * ============================================================================
 */
import {
  getSupabaseClient,
  verifyAdminAccess,
  uploadCmsImage,
  removeCmsImage,
  escapeHtml,
  sanitizeUrl
} from '../assets/js/supabase-client.js';

let supabase = null;
let activeSection = 'dashboard';

const SECTION_TITLES = {
  dashboard: 'Dashboard Overview',
  navbar: 'Navbar Menu',
  hero: 'Hero / Homepage',
  programs: 'Programs & Kurikulum',
  pricing: 'Pricing & Biaya Kursus',
  about: 'About & 4 Pilar',
  vision: 'Vision, Mission & Core Values',
  pendekatan: 'Pendekatan & 5 Tahap Alur Belajar',
  services: 'Services (Bentuk Layanan)',
  keunggulan: 'Keunggulan & Outcomes',
  gallery: 'Gallery & Dokumentasi',
  kemitraan: 'Kolaborasi & Kemitraan',
  trial: 'Halaman & Form Free Trial',
  contact: 'Contact Information',
  footer: 'Footer',
  theme: 'Tampilan, Warna & Logo Website',
  settings: 'Settings & Announcement Bar'
};

const authGateSplash = document.getElementById('authGateSplash');
const cmsShell = document.getElementById('cmsShell');
const cmsSidebar = document.getElementById('cmsSidebar');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const adminEmailLabel = document.getElementById('adminEmailLabel');
const logoutBtn = document.getElementById('logoutBtn');
const cmsPageTitle = document.getElementById('cmsPageTitle');
const cmsContentArea = document.getElementById('cmsContentArea');

const formModal = document.getElementById('cmsFormModal');
const formModalTitle = document.getElementById('cmsFormModalTitle');
const formModalBody = document.getElementById('cmsFormModalBody');
const formModalClose = document.getElementById('cmsFormModalClose');

const confirmModal = document.getElementById('cmsConfirmModal');
const confirmText = document.getElementById('cmsConfirmText');
const confirmCancel = document.getElementById('cmsConfirmCancel');
const confirmOk = document.getElementById('cmsConfirmOk');
const toastEl = document.getElementById('cmsToast');

let toastTimer = null;
function showToast(msg, type = 'success') {
  toastEl.textContent = msg;
  toastEl.className = `cms-toast ${type}`;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function resolveImgSrc(url) {
  if (!url) return '/assets/images/logo-coding-first.png';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) return url;
  return `/${url}`;
}

function openModal(title, html) {
  formModalTitle.textContent = title;
  formModalBody.innerHTML = html;
  formModal.classList.remove('hidden');
}

function closeModal() {
  formModal.classList.add('hidden');
  formModalBody.innerHTML = '';
}

formModalClose.addEventListener('click', closeModal);
formModal.addEventListener('click', (e) => {
  if (e.target === formModal) closeModal();
});

function confirmDelete(message = 'Are you sure you want to delete this item?') {
  return new Promise((resolve) => {
    confirmText.textContent = message;
    confirmModal.classList.remove('hidden');

    const cleanup = (result) => {
      confirmModal.classList.add('hidden');
      confirmOk.removeEventListener('click', onOk);
      confirmCancel.removeEventListener('click', onCancel);
      resolve(result);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    confirmOk.addEventListener('click', onOk);
    confirmCancel.addEventListener('click', onCancel);
  });
}

function formatRupiah(num) {
  return Number(num || 0).toLocaleString('id-ID');
}

function renderMediaUploaderHtml(idPrefix, currentUrl, label = 'Gambar') {
  const safeSrc = currentUrl ? resolveImgSrc(currentUrl) : '';
  return `
    <div class="cms-field full">
      <label>${escapeHtml(label)}</label>
      <div class="cms-media-box">
        <img id="${idPrefix}_preview"
             src="${escapeHtml(safeSrc || '/assets/images/logo-coding-first.png')}"
             alt="Preview"
             class="cms-media-preview"
             style="${safeSrc ? '' : 'opacity:0.35;'}">
        <div class="cms-media-actions">
          <input type="text"
                 id="${idPrefix}_url"
                 name="${idPrefix}_url"
                 class="cms-input"
                 value="${escapeHtml(currentUrl || '')}"
                 placeholder="URL gambar atau unggah file di bawah">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="file"
                   id="${idPrefix}_file"
                   accept="image/jpeg,image/png,image/webp,image/gif"
                   style="font-size:12px;max-width:220px;">
            <button type="button" id="${idPrefix}_uploadBtn" class="cms-btn cms-btn-secondary cms-btn-sm">
              ⬆️ Unggah / Ganti
            </button>
            <button type="button" id="${idPrefix}_removeBtn" class="cms-btn cms-btn-danger cms-btn-sm">
              🗑️ Hapus Gambar
            </button>
          </div>
          <small>Format: JPG, PNG, WebP, GIF (maks. 5 MB). Disimpan ke Supabase Storage bucket <code>cms-media</code>.</small>
        </div>
      </div>
    </div>`;
}

function bindMediaUploader(idPrefix, folder) {
  const urlInput = document.getElementById(`${idPrefix}_url`);
  const preview = document.getElementById(`${idPrefix}_preview`);
  const fileInput = document.getElementById(`${idPrefix}_file`);
  const uploadBtn = document.getElementById(`${idPrefix}_uploadBtn`);
  const removeBtn = document.getElementById(`${idPrefix}_removeBtn`);
  if (!urlInput || !preview) return;

  urlInput.addEventListener('input', () => {
    const val = urlInput.value.trim();
    if (val) {
      preview.src = resolveImgSrc(val);
      preview.style.opacity = '1';
    } else {
      preview.src = '/assets/images/logo-coding-first.png';
      preview.style.opacity = '0.35';
    }
  });

  uploadBtn?.addEventListener('click', async () => {
    const file = fileInput?.files?.[0];
    if (!file) {
      showToast('Pilih file gambar terlebih dahulu.', 'error');
      return;
    }
    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Mengunggah...';
    try {
      const oldUrl = urlInput.value.trim();
      const { publicUrl } = await uploadCmsImage(supabase, file, folder);
      if (oldUrl && oldUrl.includes('/cms-media/')) {
        await removeCmsImage(supabase, oldUrl);
      }
      urlInput.value = publicUrl;
      preview.src = publicUrl;
      preview.style.opacity = '1';
      fileInput.value = '';
      showToast('Gambar berhasil diunggah ke Supabase Storage!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      uploadBtn.disabled = false;
      uploadBtn.textContent = '⬆️ Unggah / Ganti';
    }
  });

  removeBtn?.addEventListener('click', async () => {
    const oldUrl = urlInput.value.trim();
    if (oldUrl && oldUrl.includes('/cms-media/')) {
      const ok = await confirmDelete('Hapus gambar ini dari Supabase Storage dan kosongkan kolom gambar?');
      if (!ok) return;
      await removeCmsImage(supabase, oldUrl);
    }
    urlInput.value = '';
    preview.src = '/assets/images/logo-coding-first.png';
    preview.style.opacity = '0.35';
    showToast('Gambar dihapus dari field (klik Simpan untuk menerapkan).');
  });
}

async function swapDisplayOrder(table, items, index, direction) {
  const targetIdx = index + direction;
  if (targetIdx < 0 || targetIdx >= items.length) return;

  const current = items[index];
  const target = items[targetIdx];
  const orderA = current.display_order ?? index + 1;
  const orderB = target.display_order ?? targetIdx + 1;

  const finalOrderA = orderA === orderB ? targetIdx + 1 : orderB;
  const finalOrderB = orderA === orderB ? index + 1 : orderA;

  const [r1, r2] = await Promise.all([
    supabase.from(table).update({ display_order: finalOrderA }).eq('id', current.id),
    supabase.from(table).update({ display_order: finalOrderB }).eq('id', target.id)
  ]);

  if (r1.error || r2.error) {
    showToast('Gagal memperbarui urutan.', 'error');
  } else {
    showToast('Urutan tampilan diperbarui.');
    renderSection(activeSection);
  }
}

async function toggleActiveStatus(table, item) {
  const { error } = await supabase
    .from(table)
    .update({ is_active: !item.is_active })
    .eq('id', item.id);

  if (error) {
    showToast(`Gagal mengubah status: ${error.message}`, 'error');
  } else {
    showToast(item.is_active ? 'Item dinonaktifkan (is_active = false).' : 'Item diaktifkan.');
    renderSection(activeSection);
  }
}

async function deleteRecord(table, id, label) {
  const ok = await confirmDelete(`Are you sure you want to delete "${label}"?`);
  if (!ok) return;

  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) {
    showToast(`Gagal menghapus: ${error.message}`, 'error');
  } else {
    showToast('Item berhasil dihapus.');
    renderSection(activeSection);
  }
}

/* ============================================================================
 * SECTION RENDERERS
 * ========================================================================== */

async function renderDashboard() {
  const [navRes, progRes, valRes, srvRes, galRes] = await Promise.all([
    supabase.from('navigation_items').select('id, is_active'),
    supabase.from('programs').select('id, is_active'),
    supabase.from('core_values').select('id, is_active'),
    supabase.from('services').select('id, is_active'),
    supabase.from('gallery').select('id, is_active')
  ]);

  const countActive = (res) => (res.data || []).filter((r) => r.is_active).length;
  const countTotal = (res) => (res.data || []).length;

  cmsContentArea.innerHTML = `
    <div class="cms-stats-grid">
      <div class="cms-stat-card">
        <div class="cms-stat-label">Menu Navbar Aktif</div>
        <div class="cms-stat-val">${countActive(navRes)} / ${countTotal(navRes)}</div>
      </div>
      <div class="cms-stat-card">
        <div class="cms-stat-label">Program Kursus Aktif</div>
        <div class="cms-stat-val">${countActive(progRes)} / ${countTotal(progRes)}</div>
      </div>
      <div class="cms-stat-card">
        <div class="cms-stat-label">Nilai Utama (Values)</div>
        <div class="cms-stat-val">${countActive(valRes)} / ${countTotal(valRes)}</div>
      </div>
      <div class="cms-stat-card">
        <div class="cms-stat-label">Layanan Aktif</div>
        <div class="cms-stat-val">${countActive(srvRes)} / ${countTotal(srvRes)}</div>
      </div>
      <div class="cms-stat-card">
        <div class="cms-stat-label">Foto Galeri Aktif</div>
        <div class="cms-stat-val">${countActive(galRes)} / ${countTotal(galRes)}</div>
      </div>
    </div>

    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Selamat Datang di Coding First Purwokerto CMS</h2>
      </div>
      <p style="font-size:14px;color:#475569;margin-bottom:16px;">
        Gunakan menu di sidebar kiri untuk mengelola seluruh konten website publik secara langsung melalui Supabase tanpa mengubah kode sumber. Perubahan yang disimpan akan otomatis tampil di website publik.
      </p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="cms-btn cms-btn-primary" data-jump="programs">Kelola Program & Harga</button>
        <button type="button" class="cms-btn cms-btn-secondary" data-jump="hero">Edit Hero Homepage</button>
        <button type="button" class="cms-btn cms-btn-secondary" data-jump="gallery">Kelola Galeri Foto</button>
        <button type="button" class="cms-btn cms-btn-secondary" data-jump="contact">Update Kontak & WA</button>
      </div>
    </div>
  `;

  cmsContentArea.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.getAttribute('data-jump')));
  });
}

/* --- NAVBAR --- */
async function renderNavbarSection() {
  const { data: items, error } = await supabase
    .from('navigation_items')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Daftar Link Navbar (Single-Line Layout Terjaga)</h2>
        <button type="button" id="addNavBtn" class="cms-btn cms-btn-primary">+ Tambah Link Navbar</button>
      </div>
      <p style="font-size:13px;color:#64748B;margin-bottom:14px;">
        Catatan: Badge "PURWOKERTO" dan logo tetap mengikuti desain resmi. Disarankan menjaga label tetap singkat agar layout desktop single-line tetap rapi.
      </p>
      <div class="cms-table-wrap">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Urutan</th>
              <th>Label Menu</th>
              <th>Link / Anchor</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${(items || [])
              .map(
                (item, idx) => `
              <tr>
                <td>
                  <strong>${item.display_order}</strong>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-move-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
                </td>
                <td><strong>${escapeHtml(item.label)}</strong></td>
                <td><code>${escapeHtml(item.href)}</code></td>
                <td><span class="cms-badge ${item.is_active ? 'cms-badge-active' : 'cms-badge-inactive'}">${item.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>
                  <div class="cms-actions-cell">
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-edit="${item.id}">Edit</button>
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-toggle="${item.id}">${item.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-del="${item.id}">Hapus</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const openNavForm = (item = null) => {
    openModal(item ? 'Edit Link Navbar' : 'Tambah Link Navbar', `
      <form id="navItemForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Label Menu *</label>
            <input type="text" name="label" class="cms-input" value="${escapeHtml(item?.label || '')}" required>
          </div>
          <div class="cms-field">
            <label>Tujuan Link (href) *</label>
            <input type="text" name="href" class="cms-input" value="${escapeHtml(item?.href || '/')}" placeholder="/program" required>
          </div>
          <div class="cms-field">
            <label>Urutan Tampil (display_order)</label>
            <input type="number" name="display_order" class="cms-input" value="${item?.display_order ?? (items?.length || 0) + 1}" min="1" required>
          </div>
          <div class="cms-field" style="justify-content:center;">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_active" ${item ? (item.is_active ? 'checked' : '') : 'checked'}>
              Tampilkan di Navbar Publik (is_active)
            </label>
          </div>
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-secondary" id="cancelModalBtn">Batal</button>
          <button type="submit" class="cms-btn cms-btn-primary">Simpan</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('navItemForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        label: fd.get('label').trim(),
        href: fd.get('href').trim(),
        display_order: Number(fd.get('display_order')) || 1,
        is_active: fd.get('is_active') === 'on'
      };
      const res = item
        ? await supabase.from('navigation_items').update(payload).eq('id', item.id)
        : await supabase.from('navigation_items').insert([payload]);

      if (res.error) {
        showToast(res.error.message, 'error');
      } else {
        closeModal();
        showToast('Menu navbar disimpan.');
        renderNavbarSection();
      }
    });
  };

  document.getElementById('addNavBtn').addEventListener('click', () => openNavForm(null));
  cmsContentArea.querySelectorAll('[data-move-up]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('navigation_items', items, Number(b.dataset.moveUp), -1))
  );
  cmsContentArea.querySelectorAll('[data-move-down]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('navigation_items', items, Number(b.dataset.moveDown), 1))
  );
  cmsContentArea.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => openNavForm(items.find((x) => x.id === b.dataset.edit)))
  );
  cmsContentArea.querySelectorAll('[data-toggle]').forEach((b) =>
    b.addEventListener('click', () => toggleActiveStatus('navigation_items', items.find((x) => x.id === b.dataset.toggle)))
  );
  cmsContentArea.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = items.find((x) => x.id === b.dataset.del);
      deleteRecord('navigation_items', target.id, target.label);
    })
  );
}

/* --- HERO --- */
async function renderHeroSection() {
  const { data: hero, error } = await supabase
    .from('hero_content')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  const h = hero || {};
  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Konten Hero / Beranda Utama</h2>
      </div>
      <form id="heroForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Badge Atas</label>
            <input type="text" name="badge_text" class="cms-input" value="${escapeHtml(h.badge_text || '')}" required>
          </div>
          <div class="cms-field">
            <label>Pill Maskot (mendukung &lt;strong&gt;)</label>
            <input type="text" name="mascot_pill_text" class="cms-input" value="${escapeHtml(h.mascot_pill_text || '')}" required>
          </div>
          <div class="cms-field">
            <label>Heading Awal</label>
            <input type="text" name="heading_prefix" class="cms-input" value="${escapeHtml(h.heading_prefix || '')}" required>
          </div>
          <div class="cms-field">
            <label>Heading Highlight (Biru)</label>
            <input type="text" name="heading_highlight" class="cms-input" value="${escapeHtml(h.heading_highlight || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Heading Akhir</label>
            <input type="text" name="heading_suffix" class="cms-input" value="${escapeHtml(h.heading_suffix || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Deskripsi Subheading</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(h.description || '')}</textarea>
          </div>
          <div class="cms-field">
            <label>Tombol CTA Utama Label</label>
            <input type="text" name="primary_cta_label" class="cms-input" value="${escapeHtml(h.primary_cta_label || '')}" required>
          </div>
          <div class="cms-field">
            <label>Tombol CTA Utama URL</label>
            <input type="text" name="primary_cta_url" class="cms-input" value="${escapeHtml(h.primary_cta_url || '/trial')}" required>
          </div>
          <div class="cms-field">
            <label>Tombol CTA Sekunder Label</label>
            <input type="text" name="secondary_cta_label" class="cms-input" value="${escapeHtml(h.secondary_cta_label || '')}" required>
          </div>
          <div class="cms-field">
            <label>Tombol CTA Sekunder URL</label>
            <input type="text" name="secondary_cta_url" class="cms-input" value="${escapeHtml(h.secondary_cta_url || '/program')}" required>
          </div>
          <div class="cms-field">
            <label>Caption Slogan Tagline</label>
            <input type="text" name="tagline_caption" class="cms-input" value="${escapeHtml(h.tagline_caption || '')}" required>
          </div>
          <div class="cms-field">
            <label>Sapaan Balon Maskot (Judul)</label>
            <input type="text" name="bubble_title" class="cms-input" value="${escapeHtml(h.bubble_title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Sapaan Balon Maskot (Subjudul)</label>
            <input type="text" name="bubble_subtitle" class="cms-input" value="${escapeHtml(h.bubble_subtitle || '')}" required>
          </div>
          <div class="cms-field">
            <label>Overlay Caption Bawah</label>
            <input type="text" name="overlay_caption" class="cms-input" value="${escapeHtml(h.overlay_caption || '')}" required>
          </div>
          ${renderMediaUploaderHtml('hero_img', h.hero_image_url, 'Gambar Hero / Maskot Utama')}
          ${renderMediaUploaderHtml('tagline_img', h.tagline_image_url, 'Gambar Slogan Tagline')}
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Perubahan Hero</button>
      </form>
    </div>
  `;

  bindMediaUploader('hero_img', 'hero');
  bindMediaUploader('tagline_img', 'hero');

  document.getElementById('heroForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      badge_text: fd.get('badge_text').trim(),
      mascot_pill_text: fd.get('mascot_pill_text').trim(),
      heading_prefix: fd.get('heading_prefix'),
      heading_highlight: fd.get('heading_highlight').trim(),
      heading_suffix: fd.get('heading_suffix'),
      description: fd.get('description').trim(),
      primary_cta_label: fd.get('primary_cta_label').trim(),
      primary_cta_url: fd.get('primary_cta_url').trim(),
      secondary_cta_label: fd.get('secondary_cta_label').trim(),
      secondary_cta_url: fd.get('secondary_cta_url').trim(),
      tagline_caption: fd.get('tagline_caption').trim(),
      bubble_title: fd.get('bubble_title').trim(),
      bubble_subtitle: fd.get('bubble_subtitle').trim(),
      overlay_caption: fd.get('overlay_caption').trim(),
      overlay_tag: h.overlay_tag || 'Official Brand Mascot — Fico',
      overlay_author: h.overlay_author || '— Coding First Purwokerto',
      hero_image_url: document.getElementById('hero_img_url').value.trim(),
      tagline_image_url: document.getElementById('tagline_img_url').value.trim(),
      pillars_json: h.pillars_json || []
    };

    const { error: saveErr } = await supabase.from('hero_content').upsert(payload);
    if (saveErr) showToast(saveErr.message, 'error');
    else showToast('Konten Hero berhasil diperbarui!');
  });
}

/* --- PROGRAMS --- */
async function renderProgramsSection() {
  const { data: items, error } = await supabase
    .from('programs')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Daftar Program Kursus</h2>
        <button type="button" id="addProgBtn" class="cms-btn cms-btn-primary">+ Tambah Program</button>
      </div>
      <div class="cms-table-wrap">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Urutan</th>
              <th>Program</th>
              <th>Kategori</th>
              <th>Usia</th>
              <th>Harga</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${(items || [])
              .map(
                (p, idx) => `
              <tr>
                <td>
                  <strong>${p.display_order}</strong>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
                </td>
                <td><strong>${escapeHtml(p.icon)} ${escapeHtml(p.title)}</strong>${p.is_featured ? '<br><small style="color:#D97706;">★ Featured</small>' : ''}</td>
                <td>${escapeHtml(p.category_tag)} <small>(${escapeHtml(p.filter_category)})</small></td>
                <td>${escapeHtml(p.age_range)}</td>
                <td>Rp ${escapeHtml(p.price_display)}</td>
                <td><span class="cms-badge ${p.is_active ? 'cms-badge-active' : 'cms-badge-inactive'}">${p.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>
                  <div class="cms-actions-cell">
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-edit="${p.id}">Edit</button>
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-toggle="${p.id}">${p.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-del="${p.id}">Hapus</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const openProgramForm = (p = null) => {
    const levelsText = (p?.levels_json || [])
      .map((l) => `${l.badge || 'Level'} | ${l.title || ''} | ${l.description || ''}`)
      .join('\n');
    const benefitsText = (p?.benefits_json || []).join('\n');

    openModal(p ? `Edit Program: ${p.title}` : 'Tambah Program Baru', `
      <form id="programForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Nama Program *</label>
            <input type="text" name="title" class="cms-input" value="${escapeHtml(p?.title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Slug URL Unik *</label>
            <input type="text" name="slug" class="cms-input" value="${escapeHtml(p?.slug || '')}" placeholder="kelas-coding" required>
          </div>
          <div class="cms-field">
            <label>Label Kategori</label>
            <input type="text" name="category_tag" class="cms-input" value="${escapeHtml(p?.category_tag || 'Teknologi & Komputasi')}" required>
          </div>
          <div class="cms-field">
            <label>Filter Tab</label>
            <select name="filter_category" class="cms-select">
              <option value="tech" ${p?.filter_category === 'tech' ? 'selected' : ''}>Teknologi & Coding (tech)</option>
              <option value="lang" ${p?.filter_category === 'lang' ? 'selected' : ''}>Bahasa & Jurnalistik (lang)</option>
              <option value="stem" ${p?.filter_category === 'stem' ? 'selected' : ''}>Calistung & Math (stem)</option>
            </select>
          </div>
          <div class="cms-field">
            <label>Ikon Emoji</label>
            <input type="text" name="icon" class="cms-input" value="${escapeHtml(p?.icon || '💻')}">
          </div>
          <div class="cms-field">
            <label>Target Usia</label>
            <input type="text" name="age_range" class="cms-input" value="${escapeHtml(p?.age_range || '🎯 Target Usia: 3 – 18 Tahun')}" required>
          </div>
          <div class="cms-field">
            <label>Harga Angka (IDR) *</label>
            <input type="number" name="price" class="cms-input" value="${p?.price ?? 300000}" min="0" step="1000" required>
          </div>
          <div class="cms-field">
            <label>Info Sesi & Durasi</label>
            <input type="text" name="session_info" class="cms-input" value="${escapeHtml(p?.session_info || 'Per 4X Pertemuan')}" required>
          </div>
          <div class="cms-field">
            <label>Durasi / Sesi</label>
            <input type="text" name="duration" class="cms-input" value="${escapeHtml(p?.duration || '⏱ 60 Menit / Sesi')}" required>
          </div>
          <div class="cms-field">
            <label>Urutan Tampil</label>
            <input type="number" name="display_order" class="cms-input" value="${p?.display_order ?? (items?.length || 0) + 1}" min="1" required>
          </div>
          <div class="cms-field full">
            <label>Quote Tagline (opsional)</label>
            <input type="text" name="tagline_quote" class="cms-input" value="${escapeHtml(p?.tagline_quote || '')}">
          </div>
          <div class="cms-field full">
            <label>Deskripsi Program *</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(p?.description || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label>Daftar Level (1 baris per level: Badge | Judul | Deskripsi)</label>
            <textarea name="levels_text" class="cms-textarea" rows="4">${escapeHtml(levelsText)}</textarea>
          </div>
          <div class="cms-field full">
            <label>Manfaat Kelas (1 baris per pill manfaat)</label>
            <textarea name="benefits_text" class="cms-textarea" rows="3">${escapeHtml(benefitsText)}</textarea>
          </div>
          <div class="cms-field">
            <label>Teks Tombol WA</label>
            <input type="text" name="wa_cta_label" class="cms-input" value="${escapeHtml(p?.wa_cta_label || 'Daftar Kelas via WA')}" required>
          </div>
          <div class="cms-field">
            <label>Identifier Free Trial</label>
            <input type="text" name="trial_identifier" class="cms-input" value="${escapeHtml(p?.trial_identifier || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Pesan Otomatis WhatsApp</label>
            <textarea name="wa_message" class="cms-textarea" rows="2">${escapeHtml(p?.wa_message || '')}</textarea>
          </div>
          <div class="cms-field">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_featured" ${p?.is_featured ? 'checked' : ''}>
              Tandai Program Populer (Featured)
            </label>
          </div>
          <div class="cms-field">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_active" ${p ? (p.is_active ? 'checked' : '') : 'checked'}>
              Program Aktif (is_active)
            </label>
          </div>
          ${renderMediaUploaderHtml('prog_img', p?.image_url || '', 'Gambar Dokumentasi Program (Opsional)')}
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-secondary" id="cancelModalBtn">Batal</button>
          <button type="submit" class="cms-btn cms-btn-primary">Simpan Program</button>
        </div>
      </form>
    `);

    bindMediaUploader('prog_img', 'programs');
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('programForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const priceNum = Number(fd.get('price')) || 0;

      const levels = String(fd.get('levels_text') || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const [badge, title, description] = line.split('|').map((s) => s.trim());
          return {
            badge: badge || `Level ${i + 1}`,
            badge_class: `badge-lvl-${(i % 3) + 1}`,
            title: title || '',
            description: description || ''
          };
        });

      const benefits = String(fd.get('benefits_text') || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: fd.get('title').trim(),
        slug: fd.get('slug').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        category_tag: fd.get('category_tag').trim(),
        category_tag_class: p?.category_tag_class || 'tag-blue',
        filter_category: fd.get('filter_category'),
        icon: fd.get('icon').trim() || '💻',
        icon_bg_class: p?.icon_bg_class || 'bg-blue-soft',
        age_range: fd.get('age_range').trim(),
        tagline_quote: fd.get('tagline_quote').trim() || null,
        description: fd.get('description').trim(),
        price: priceNum,
        price_display: formatRupiah(priceNum),
        session_info: fd.get('session_info').trim(),
        duration: fd.get('duration').trim(),
        is_featured: fd.get('is_featured') === 'on',
        popular_badge: fd.get('is_featured') === 'on' ? (p?.popular_badge || '🔥 Paling Diminati') : null,
        image_url: document.getElementById('prog_img_url').value.trim() || null,
        levels_json: levels,
        benefits_json: benefits,
        wa_cta_label: fd.get('wa_cta_label').trim(),
        wa_message: fd.get('wa_message').trim(),
        wa_btn_class: fd.get('is_featured') === 'on' ? 'btn-energy' : (p?.wa_btn_class || 'btn-primary'),
        trial_cta_label: p?.trial_cta_label || 'Coba Free Trial Kelas Ini',
        trial_identifier: fd.get('trial_identifier').trim(),
        display_order: Number(fd.get('display_order')) || 1,
        is_active: fd.get('is_active') === 'on'
      };

      const res = p
        ? await supabase.from('programs').update(payload).eq('id', p.id)
        : await supabase.from('programs').insert([payload]);

      if (res.error) showToast(res.error.message, 'error');
      else {
        closeModal();
        showToast('Program kursus berhasil disimpan.');
        renderProgramsSection();
      }
    });
  };

  document.getElementById('addProgBtn').addEventListener('click', () => openProgramForm(null));
  cmsContentArea.querySelectorAll('[data-up]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('programs', items, Number(b.dataset.up), -1))
  );
  cmsContentArea.querySelectorAll('[data-down]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('programs', items, Number(b.dataset.down), 1))
  );
  cmsContentArea.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => openProgramForm(items.find((x) => x.id === b.dataset.edit)))
  );
  cmsContentArea.querySelectorAll('[data-toggle]').forEach((b) =>
    b.addEventListener('click', () => toggleActiveStatus('programs', items.find((x) => x.id === b.dataset.toggle)))
  );
  cmsContentArea.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = items.find((x) => x.id === b.dataset.del);
      deleteRecord('programs', target.id, target.title);
    })
  );
}

/* --- PRICING (Quick Matrix Editor for Programs Pricing) --- */
async function renderPricingSection() {
  const { data: items, error } = await supabase
    .from('programs')
    .select('id, title, price, price_display, session_info, duration, display_order, is_active')
    .order('display_order', { ascending: true });

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Pengaturan Harga & Paket Pertemuan</h2>
      </div>
      <p style="font-size:13px;color:#64748B;margin-bottom:16px;">
        Perbarui harga kursus, keterangan pertemuan, dan durasi tiap program secara cepat. Perubahan langsung tersinkronisasi dengan kartu Program & Harga di website.
      </p>
      <form id="pricingMatrixForm">
        <div class="cms-table-wrap">
          <table class="cms-table">
            <thead>
              <tr>
                <th>Program</th>
                <th>Harga (Rp)</th>
                <th>Keterangan Sesi</th>
                <th>Durasi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${(items || [])
                .map(
                  (p) => `
                <tr data-prog-id="${p.id}">
                  <td><strong>${escapeHtml(p.title)}</strong></td>
                  <td><input type="number" class="cms-input pricing-price" value="${p.price}" min="0" step="1000" style="min-width:130px;"></td>
                  <td><input type="text" class="cms-input pricing-session" value="${escapeHtml(p.session_info)}" style="min-width:160px;"></td>
                  <td><input type="text" class="cms-input pricing-duration" value="${escapeHtml(p.duration)}" style="min-width:150px;"></td>
                  <td>
                    <label class="cms-checkbox-row">
                      <input type="checkbox" class="pricing-active" ${p.is_active ? 'checked' : ''}>
                      Aktif
                    </label>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div style="margin-top:16px;">
          <button type="submit" class="cms-btn cms-btn-primary">Simpan Semua Harga</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('pricingMatrixForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const rows = [...cmsContentArea.querySelectorAll('tr[data-prog-id]')];
    const updates = rows.map((tr) => {
      const id = tr.dataset.progId;
      const price = Number(tr.querySelector('.pricing-price').value) || 0;
      const session_info = tr.querySelector('.pricing-session').value.trim();
      const duration = tr.querySelector('.pricing-duration').value.trim();
      const is_active = tr.querySelector('.pricing-active').checked;
      return supabase
        .from('programs')
        .update({ price, price_display: formatRupiah(price), session_info, duration, is_active })
        .eq('id', id);
    });

    const results = await Promise.all(updates);
    const failed = results.find((r) => r.error);
    if (failed) showToast(failed.error.message, 'error');
    else {
      showToast('Seluruh harga & durasi berhasil diperbarui!');
      renderPricingSection();
    }
  });
}

/* --- ABOUT --- */
async function renderAboutSection() {
  const { data: about, error } = await supabase
    .from('about_content')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  const a = about || {};
  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Profil Singkat & Format Pembelajaran (Section 01)</h2>
      </div>
      <form id="aboutForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Tag Section</label>
            <input type="text" name="section_tag" class="cms-input" value="${escapeHtml(a.section_tag || '')}" required>
          </div>
          <div class="cms-field">
            <label>Judul Heading</label>
            <input type="text" name="heading" class="cms-input" value="${escapeHtml(a.heading || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Deskripsi Utama</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(a.description || '')}</textarea>
          </div>
          <div class="cms-field">
            <label>Judul Format Belajar</label>
            <input type="text" name="format_title" class="cms-input" value="${escapeHtml(a.format_title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Judul Target Audience</label>
            <input type="text" name="target_title" class="cms-input" value="${escapeHtml(a.target_title || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Tag Format Pembelajaran (1 baris per tag)</label>
            <textarea name="format_tags" class="cms-textarea" rows="4">${escapeHtml((a.format_tags_json || []).join('\n'))}</textarea>
          </div>
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Perubahan About</button>
      </form>
    </div>
  `;

  document.getElementById('aboutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      section_tag: fd.get('section_tag').trim(),
      heading: fd.get('heading').trim(),
      description: fd.get('description').trim(),
      format_title: fd.get('format_title').trim(),
      target_title: fd.get('target_title').trim(),
      format_tags_json: String(fd.get('format_tags') || '').split('\n').map((s) => s.trim()).filter(Boolean),
      pillars_json: a.pillars_json || [],
      targets_json: a.targets_json || []
    };
    const { error: saveErr } = await supabase.from('about_content').upsert(payload);
    if (saveErr) showToast(saveErr.message, 'error');
    else showToast('Bagian About berhasil disimpan!');
  });
}

/* --- VISION & VALUES --- */
async function renderVisionValuesSection() {
  const [vmRes, valRes] = await Promise.all([
    supabase.from('vision_mission_content').select('*').eq('id', 'default').maybeSingle(),
    supabase.from('core_values').select('*').order('display_order', { ascending: true })
  ]);

  const vm = vmRes.data || {};
  const values = valRes.data || [];

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Visi &amp; Misi (Section 02)</h2>
      </div>
      <form id="vmForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Tag Section</label>
            <input type="text" name="section_tag" class="cms-input" value="${escapeHtml(vm.section_tag || '')}" required>
          </div>
          <div class="cms-field">
            <label>Judul Heading</label>
            <input type="text" name="heading" class="cms-input" value="${escapeHtml(vm.heading || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Deskripsi Section</label>
            <textarea name="description" class="cms-textarea">${escapeHtml(vm.description || '')}</textarea>
          </div>
          <div class="cms-field">
            <label>Quote Visi Utama</label>
            <input type="text" name="vision_quote" class="cms-input" value="${escapeHtml(vm.vision_quote || '')}" required>
          </div>
          <div class="cms-field">
            <label>Judul Nilai Utama</label>
            <input type="text" name="values_heading" class="cms-input" value="${escapeHtml(vm.values_heading || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Penjelasan Visi</label>
            <textarea name="vision_description" class="cms-textarea">${escapeHtml(vm.vision_description || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label>Daftar Misi (1 baris per poin misi)</label>
            <textarea name="missions_text" class="cms-textarea" rows="5">${escapeHtml((vm.missions_json || []).join('\n'))}</textarea>
          </div>
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Visi &amp; Misi</button>
      </form>
    </div>

    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Core Values (Nilai Utama)</h2>
        <button type="button" id="addValueBtn" class="cms-btn cms-btn-primary">+ Tambah Nilai</button>
      </div>
      <div class="cms-table-wrap">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Urutan</th>
              <th>Nilai</th>
              <th>Subjudul</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${values
              .map(
                (v, idx) => `
              <tr>
                <td>
                  <strong>${v.display_order}</strong>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-vup="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-vdown="${idx}" ${idx === values.length - 1 ? 'disabled' : ''}>↓</button>
                </td>
                <td><strong>${escapeHtml(v.icon)} ${escapeHtml(v.title)}</strong></td>
                <td>${escapeHtml(v.subtitle)}</td>
                <td><span class="cms-badge ${v.is_active ? 'cms-badge-active' : 'cms-badge-inactive'}">${v.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>
                  <div class="cms-actions-cell">
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-vedit="${v.id}">Edit</button>
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-vtoggle="${v.id}">${v.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-vdel="${v.id}">Hapus</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('vmForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      section_tag: fd.get('section_tag').trim(),
      heading: fd.get('heading').trim(),
      description: fd.get('description').trim(),
      vision_badge: vm.vision_badge || 'Visi Utama',
      vision_quote: fd.get('vision_quote').trim(),
      vision_description: fd.get('vision_description').trim(),
      mission_badge: vm.mission_badge || '6 Misi Kami',
      missions_json: String(fd.get('missions_text') || '').split('\n').map((s) => s.trim()).filter(Boolean),
      values_heading: fd.get('values_heading').trim()
    };
    const { error } = await supabase.from('vision_mission_content').upsert(payload);
    if (error) showToast(error.message, 'error');
    else showToast('Visi & Misi berhasil diperbarui!');
  });

  const openValueForm = (item = null) => {
    openModal(item ? 'Edit Core Value' : 'Tambah Core Value', `
      <form id="valueForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Judul *</label>
            <input type="text" name="title" class="cms-input" value="${escapeHtml(item?.title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Subjudul *</label>
            <input type="text" name="subtitle" class="cms-input" value="${escapeHtml(item?.subtitle || '')}" required>
          </div>
          <div class="cms-field">
            <label>Ikon Emoji</label>
            <input type="text" name="icon" class="cms-input" value="${escapeHtml(item?.icon || '⚡')}">
          </div>
          <div class="cms-field">
            <label>Urutan Tampil</label>
            <input type="number" name="display_order" class="cms-input" value="${item?.display_order ?? values.length + 1}" min="1" required>
          </div>
          <div class="cms-field full">
            <label>Deskripsi *</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(item?.description || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_active" ${item ? (item.is_active ? 'checked' : '') : 'checked'}>
              Aktif (is_active)
            </label>
          </div>
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-secondary" id="cancelModalBtn">Batal</button>
          <button type="submit" class="cms-btn cms-btn-primary">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('valueForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        title: fd.get('title').trim(),
        subtitle: fd.get('subtitle').trim(),
        icon: fd.get('icon').trim() || '⚡',
        icon_bg_class: item?.icon_bg_class || 'bg-blue-soft',
        description: fd.get('description').trim(),
        display_order: Number(fd.get('display_order')) || 1,
        is_active: fd.get('is_active') === 'on'
      };
      const res = item
        ? await supabase.from('core_values').update(payload).eq('id', item.id)
        : await supabase.from('core_values').insert([payload]);
      if (res.error) showToast(res.error.message, 'error');
      else {
        closeModal();
        showToast('Nilai utama disimpan.');
        renderVisionValuesSection();
      }
    });
  };

  document.getElementById('addValueBtn').addEventListener('click', () => openValueForm(null));
  cmsContentArea.querySelectorAll('[data-vup]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('core_values', values, Number(b.dataset.vup), -1))
  );
  cmsContentArea.querySelectorAll('[data-vdown]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('core_values', values, Number(b.dataset.vdown), 1))
  );
  cmsContentArea.querySelectorAll('[data-vedit]').forEach((b) =>
    b.addEventListener('click', () => openValueForm(values.find((x) => x.id === b.dataset.vedit)))
  );
  cmsContentArea.querySelectorAll('[data-vtoggle]').forEach((b) =>
    b.addEventListener('click', () => toggleActiveStatus('core_values', values.find((x) => x.id === b.dataset.vtoggle)))
  );
  cmsContentArea.querySelectorAll('[data-vdel]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = values.find((x) => x.id === b.dataset.vdel);
      deleteRecord('core_values', target.id, target.title);
    })
  );
}

/* --- SERVICES --- */
async function renderServicesSection() {
  const { data: items, error } = await supabase
    .from('services')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Bentuk Layanan Pembelajaran (Section 05)</h2>
        <button type="button" id="addSrvBtn" class="cms-btn cms-btn-primary">+ Tambah Layanan</button>
      </div>
      <div class="cms-table-wrap">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Urutan</th>
              <th>Kategori</th>
              <th>Nama Layanan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${(items || [])
              .map(
                (s, idx) => `
              <tr>
                <td>
                  <strong>${s.display_order}</strong>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
                </td>
                <td>${escapeHtml(s.category_label)}</td>
                <td><strong>${escapeHtml(s.title)}</strong></td>
                <td><span class="cms-badge ${s.is_active ? 'cms-badge-active' : 'cms-badge-inactive'}">${s.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>
                  <div class="cms-actions-cell">
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-edit="${s.id}">Edit</button>
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-toggle="${s.id}">${s.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-del="${s.id}">Hapus</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const openSrvForm = (item = null) => {
    openModal(item ? 'Edit Layanan' : 'Tambah Layanan', `
      <form id="srvForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Nama Layanan *</label>
            <input type="text" name="title" class="cms-input" value="${escapeHtml(item?.title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Label Kategori *</label>
            <input type="text" name="category_label" class="cms-input" value="${escapeHtml(item?.category_label || 'Rutin')}" required>
          </div>
          <div class="cms-field">
            <label>Warna Badge</label>
            <select name="category_class" class="cms-select">
              <option value="cat-blue" ${item?.category_class === 'cat-blue' ? 'selected' : ''}>Biru</option>
              <option value="cat-orange" ${item?.category_class === 'cat-orange' ? 'selected' : ''}>Oranye</option>
              <option value="cat-emerald" ${item?.category_class === 'cat-emerald' ? 'selected' : ''}>Hijau</option>
              <option value="cat-amber" ${item?.category_class === 'cat-amber' ? 'selected' : ''}>Kuning</option>
            </select>
          </div>
          <div class="cms-field">
            <label>Urutan Tampil</label>
            <input type="number" name="display_order" class="cms-input" value="${item?.display_order ?? (items?.length || 0) + 1}" min="1" required>
          </div>
          <div class="cms-field full">
            <label>Deskripsi *</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(item?.description || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_active" ${item ? (item.is_active ? 'checked' : '') : 'checked'}>
              Aktif (is_active)
            </label>
          </div>
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-secondary" id="cancelModalBtn">Batal</button>
          <button type="submit" class="cms-btn cms-btn-primary">Simpan</button>
        </div>
      </form>
    `);
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('srvForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = {
        title: fd.get('title').trim(),
        category_label: fd.get('category_label').trim(),
        category_class: fd.get('category_class'),
        description: fd.get('description').trim(),
        display_order: Number(fd.get('display_order')) || 1,
        is_active: fd.get('is_active') === 'on'
      };
      const res = item
        ? await supabase.from('services').update(payload).eq('id', item.id)
        : await supabase.from('services').insert([payload]);
      if (res.error) showToast(res.error.message, 'error');
      else {
        closeModal();
        showToast('Layanan berhasil disimpan.');
        renderServicesSection();
      }
    });
  };

  document.getElementById('addSrvBtn').addEventListener('click', () => openSrvForm(null));
  cmsContentArea.querySelectorAll('[data-up]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('services', items, Number(b.dataset.up), -1))
  );
  cmsContentArea.querySelectorAll('[data-down]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('services', items, Number(b.dataset.down), 1))
  );
  cmsContentArea.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => openSrvForm(items.find((x) => x.id === b.dataset.edit)))
  );
  cmsContentArea.querySelectorAll('[data-toggle]').forEach((b) =>
    b.addEventListener('click', () => toggleActiveStatus('services', items.find((x) => x.id === b.dataset.toggle)))
  );
  cmsContentArea.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = items.find((x) => x.id === b.dataset.del);
      deleteRecord('services', target.id, target.title);
    })
  );
}

/* --- GALLERY --- */
async function renderGallerySection() {
  const { data: items, error } = await supabase
    .from('gallery')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Galeri &amp; Dokumentasi Kegiatan Nyata (Section 07)</h2>
        <button type="button" id="addGalBtn" class="cms-btn cms-btn-primary">+ Tambah Foto Galeri</button>
      </div>
      <div class="cms-table-wrap">
        <table class="cms-table">
          <thead>
            <tr>
              <th>Urutan</th>
              <th>Preview</th>
              <th>Judul &amp; Kategori</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${(items || [])
              .map(
                (g, idx) => `
              <tr>
                <td>
                  <strong>${g.display_order}</strong>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
                </td>
                <td><img src="${escapeHtml(resolveImgSrc(g.image_url))}" alt="${escapeHtml(g.title)}" class="cms-thumb"></td>
                <td><strong>${escapeHtml(g.title)}</strong><br><small style="color:#64748B;">${escapeHtml(g.badge_label || g.category)}</small></td>
                <td><span class="cms-badge ${g.is_active ? 'cms-badge-active' : 'cms-badge-inactive'}">${g.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>
                  <div class="cms-actions-cell">
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-edit="${g.id}">Edit</button>
                    <button type="button" class="cms-btn cms-btn-secondary cms-btn-sm" data-toggle="${g.id}">${g.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button type="button" class="cms-btn cms-btn-danger cms-btn-sm" data-del="${g.id}">Hapus</button>
                  </div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const openGalForm = (item = null) => {
    openModal(item ? 'Edit Dokumentasi Galeri' : 'Tambah Dokumentasi Galeri', `
      <form id="galForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Judul Foto *</label>
            <input type="text" name="title" class="cms-input" value="${escapeHtml(item?.title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Kategori *</label>
            <input type="text" name="category" class="cms-input" value="${escapeHtml(item?.category || 'Coding')}" required>
          </div>
          <div class="cms-field">
            <label>Badge Foto *</label>
            <input type="text" name="badge_label" class="cms-input" value="${escapeHtml(item?.badge_label || '💻 Kelas Coding')}" required>
          </div>
          <div class="cms-field">
            <label>Warna Badge</label>
            <select name="badge_class" class="cms-select">
              <option value="badge-cat-blue" ${item?.badge_class === 'badge-cat-blue' ? 'selected' : ''}>Biru</option>
              <option value="badge-cat-green" ${item?.badge_class === 'badge-cat-green' ? 'selected' : ''}>Hijau</option>
              <option value="badge-cat-orange" ${item?.badge_class === 'badge-cat-orange' ? 'selected' : ''}>Oranye</option>
              <option value="badge-cat-amber" ${item?.badge_class === 'badge-cat-amber' ? 'selected' : ''}>Kuning</option>
            </select>
          </div>
          <div class="cms-field">
            <label>Urutan Tampil</label>
            <input type="number" name="display_order" class="cms-input" value="${item?.display_order ?? (items?.length || 0) + 1}" min="1" required>
          </div>
          <div class="cms-field" style="justify-content:center;">
            <label class="cms-checkbox-row">
              <input type="checkbox" name="is_active" ${item ? (item.is_active ? 'checked' : '') : 'checked'}>
              Aktif (is_active)
            </label>
          </div>
          <div class="cms-field full">
            <label>Deskripsi Kartu *</label>
            <textarea name="description" class="cms-textarea" required>${escapeHtml(item?.description || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label>Judul Lightbox (saat foto diklik)</label>
            <input type="text" name="lightbox_title" class="cms-input" value="${escapeHtml(item?.lightbox_title || '')}">
          </div>
          <div class="cms-field full">
            <label>Deskripsi Lightbox</label>
            <textarea name="lightbox_description" class="cms-textarea">${escapeHtml(item?.lightbox_description || '')}</textarea>
          </div>
          ${renderMediaUploaderHtml('gal_img', item?.image_url || '', 'Foto Dokumentasi *')}
        </div>
        <div class="cms-modal-footer">
          <button type="button" class="cms-btn cms-btn-secondary" id="cancelModalBtn">Batal</button>
          <button type="submit" class="cms-btn cms-btn-primary">Simpan</button>
        </div>
      </form>
    `);

    bindMediaUploader('gal_img', 'gallery');
    document.getElementById('cancelModalBtn').addEventListener('click', closeModal);
    document.getElementById('galForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const imageUrl = document.getElementById('gal_img_url').value.trim();
      if (!imageUrl) {
        showToast('Unggah atau masukkan URL gambar terlebih dahulu.', 'error');
        return;
      }
      const payload = {
        title: fd.get('title').trim(),
        category: fd.get('category').trim(),
        badge_label: fd.get('badge_label').trim(),
        badge_class: fd.get('badge_class'),
        description: fd.get('description').trim(),
        image_url: imageUrl,
        lightbox_title: fd.get('lightbox_title').trim() || fd.get('title').trim(),
        lightbox_description: fd.get('lightbox_description').trim() || fd.get('description').trim(),
        display_order: Number(fd.get('display_order')) || 1,
        is_active: fd.get('is_active') === 'on'
      };
      const res = item
        ? await supabase.from('gallery').update(payload).eq('id', item.id)
        : await supabase.from('gallery').insert([payload]);
      if (res.error) showToast(res.error.message, 'error');
      else {
        closeModal();
        showToast('Foto galeri berhasil disimpan.');
        renderGallerySection();
      }
    });
  };

  document.getElementById('addGalBtn').addEventListener('click', () => openGalForm(null));
  cmsContentArea.querySelectorAll('[data-up]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('gallery', items, Number(b.dataset.up), -1))
  );
  cmsContentArea.querySelectorAll('[data-down]').forEach((b) =>
    b.addEventListener('click', () => swapDisplayOrder('gallery', items, Number(b.dataset.down), 1))
  );
  cmsContentArea.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => openGalForm(items.find((x) => x.id === b.dataset.edit)))
  );
  cmsContentArea.querySelectorAll('[data-toggle]').forEach((b) =>
    b.addEventListener('click', () => toggleActiveStatus('gallery', items.find((x) => x.id === b.dataset.toggle)))
  );
  cmsContentArea.querySelectorAll('[data-del]').forEach((b) =>
    b.addEventListener('click', () => {
      const target = items.find((x) => x.id === b.dataset.del);
      deleteRecord('gallery', target.id, target.title);
    })
  );
}

/* --- CONTACT INFORMATION --- */
async function renderContactSection() {
  const { data: contact, error } = await supabase
    .from('contact_information')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  const c = contact || {};
  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Informasi Kontak Resmi &amp; Integrasi WhatsApp</h2>
      </div>
      <form id="contactForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Tag Section</label>
            <input type="text" name="section_tag" class="cms-input" value="${escapeHtml(c.section_tag || '')}" required>
          </div>
          <div class="cms-field">
            <label>Heading Kontak</label>
            <input type="text" name="heading" class="cms-input" value="${escapeHtml(c.heading || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Kalimat Pengantar</label>
            <textarea name="lead_text" class="cms-textarea" required>${escapeHtml(c.lead_text || '')}</textarea>
          </div>
          <div class="cms-field full">
            <label>Alamat Studio Lengkap</label>
            <textarea name="address" class="cms-textarea" required>${escapeHtml(c.address || '')}</textarea>
          </div>
          <div class="cms-field">
            <label>Nomor WhatsApp API (format 628xxx)</label>
            <input type="text" name="whatsapp_number" class="cms-input" value="${escapeHtml(c.whatsapp_number || '')}" required>
          </div>
          <div class="cms-field">
            <label>Tampilan Nomor WhatsApp</label>
            <input type="text" name="whatsapp_display" class="cms-input" value="${escapeHtml(c.whatsapp_display || '')}" required>
          </div>
          <div class="cms-field">
            <label>Email Resmi</label>
            <input type="email" name="email" class="cms-input" value="${escapeHtml(c.email || '')}" required>
          </div>
          <div class="cms-field">
            <label>Handle Instagram</label>
            <input type="text" name="instagram_handle" class="cms-input" value="${escapeHtml(c.instagram_handle || '')}" required>
          </div>
          <div class="cms-field">
            <label>URL Instagram</label>
            <input type="url" name="instagram_url" class="cms-input" value="${escapeHtml(c.instagram_url || '')}" required>
          </div>
          <div class="cms-field">
            <label>Google Maps URL (Opsional)</label>
            <input type="url" name="google_maps_url" class="cms-input" value="${escapeHtml(c.google_maps_url || '')}">
          </div>
          <div class="cms-field">
            <label>Judul Kartu Konsultasi WA</label>
            <input type="text" name="direct_wa_title" class="cms-input" value="${escapeHtml(c.direct_wa_title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Deskripsi Kartu Konsultasi WA</label>
            <input type="text" name="direct_wa_desc" class="cms-input" value="${escapeHtml(c.direct_wa_desc || '')}" required>
          </div>
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Kontak Resmi</button>
      </form>
    </div>
  `;

  document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      section_tag: fd.get('section_tag').trim(),
      heading: fd.get('heading').trim(),
      lead_text: fd.get('lead_text').trim(),
      address: fd.get('address').trim(),
      whatsapp_number: fd.get('whatsapp_number').trim(),
      whatsapp_display: fd.get('whatsapp_display').trim(),
      email: fd.get('email').trim(),
      instagram_handle: fd.get('instagram_handle').trim(),
      instagram_url: fd.get('instagram_url').trim(),
      google_maps_url: fd.get('google_maps_url').trim(),
      direct_wa_title: fd.get('direct_wa_title').trim(),
      direct_wa_desc: fd.get('direct_wa_desc').trim()
    };
    const { error: saveErr } = await supabase.from('contact_information').upsert(payload);
    if (saveErr) showToast(saveErr.message, 'error');
    else showToast('Informasi kontak berhasil diperbarui!');
  });
}

/* --- FOOTER --- */
async function renderFooterSection() {
  const { data: footer, error } = await supabase
    .from('footer_content')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  const f = footer || {};
  const serializeLinks = (arr) => (arr || []).map((l) => `${l.label} | ${l.href}`).join('\n');
  const parseLinks = (str) =>
    String(str || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, href] = line.split('|').map((x) => x.trim());
        return { label: label || '', href: href || '#' };
      });

  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Konten Footer</h2>
      </div>
      <form id="footerForm">
        <div class="cms-form-grid">
          <div class="cms-field">
            <label>Sub-Brand</label>
            <input type="text" name="sub_brand" class="cms-input" value="${escapeHtml(f.sub_brand || '')}" required>
          </div>
          <div class="cms-field">
            <label>Judul Maskot Footer</label>
            <input type="text" name="mascot_title" class="cms-input" value="${escapeHtml(f.mascot_title || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Tagline Footer</label>
            <textarea name="tagline" class="cms-textarea" required>${escapeHtml(f.tagline || '')}</textarea>
          </div>
          <div class="cms-field">
            <label>Subjudul Maskot Footer</label>
            <input type="text" name="mascot_subtitle" class="cms-input" value="${escapeHtml(f.mascot_subtitle || '')}" required>
          </div>
          <div class="cms-field">
            <label>Teks Copyright</label>
            <input type="text" name="copyright_text" class="cms-input" value="${escapeHtml(f.copyright_text || '')}" required>
          </div>
          <div class="cms-field full">
            <label>Link Kolom Program (1 baris: Label | #href)</label>
            <textarea name="program_links" class="cms-textarea" rows="4">${escapeHtml(serializeLinks(f.program_links_json))}</textarea>
          </div>
          <div class="cms-field full">
            <label>Link Kolom Informasi (1 baris: Label | #href)</label>
            <textarea name="info_links" class="cms-textarea" rows="4">${escapeHtml(serializeLinks(f.info_links_json))}</textarea>
          </div>
          <div class="cms-field full">
            <label>Link Bottom Bar (1 baris: Label | #href)</label>
            <textarea name="legal_links" class="cms-textarea" rows="3">${escapeHtml(serializeLinks(f.legal_links_json))}</textarea>
          </div>
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Footer</button>
      </form>
    </div>
  `;

  document.getElementById('footerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      sub_brand: fd.get('sub_brand').trim(),
      tagline: fd.get('tagline').trim(),
      mascot_title: fd.get('mascot_title').trim(),
      mascot_subtitle: fd.get('mascot_subtitle').trim(),
      copyright_text: fd.get('copyright_text').trim(),
      program_links_json: parseLinks(fd.get('program_links')),
      info_links_json: parseLinks(fd.get('info_links')),
      legal_links_json: parseLinks(fd.get('legal_links'))
    };
    const { error: saveErr } = await supabase.from('footer_content').upsert(payload);
    if (saveErr) showToast(saveErr.message, 'error');
    else showToast('Footer berhasil diperbarui!');
  });
}

/* --- SETTINGS --- */
async function renderSettingsSection() {
  const { data: settings, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    cmsContentArea.innerHTML = `<div class="cms-alert cms-alert-error">${escapeHtml(error.message)}</div>`;
    return;
  }

  const s = settings || {};
  cmsContentArea.innerHTML = `
    <div class="cms-card">
      <div class="cms-card-header">
        <h2>Pengaturan Umum &amp; Announcement Bar</h2>
      </div>
      <form id="settingsForm">
        <div class="cms-form-grid">
          <div class="cms-field full">
            <label>Judul Halaman Browser (Page Title)</label>
            <input type="text" name="site_title" class="cms-input" value="${escapeHtml(s.site_title || '')}" required>
          </div>
          <div class="cms-field">
            <label>Pill Pengumuman Atas</label>
            <input type="text" name="announcement_pill" class="cms-input" value="${escapeHtml(s.announcement_pill || '')}" required>
          </div>
          <div class="cms-field">
            <label>Teks Badge Studio Navbar</label>
            <input type="text" name="studio_badge_text" class="cms-input" value="${escapeHtml(s.studio_badge_text || 'Purwokerto')}" required>
          </div>
          <div class="cms-field full">
            <label>Teks Announcement Bar (mendukung &lt;strong&gt;)</label>
            <input type="text" name="announcement_text" class="cms-input" value="${escapeHtml(s.announcement_text || '')}" required>
          </div>
          <div class="cms-field">
            <label>Label Link Announcement Bar</label>
            <input type="text" name="announcement_link_label" class="cms-input" value="${escapeHtml(s.announcement_link_label || '')}" required>
          </div>
          <div class="cms-field">
            <label>URL Link Announcement Bar</label>
            <input type="text" name="announcement_link_url" class="cms-input" value="${escapeHtml(s.announcement_link_url || '/trial')}" required>
          </div>
        </div>
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Pengaturan</button>
      </form>
    </div>
  `;

  document.getElementById('settingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      id: 'default',
      site_title: fd.get('site_title').trim(),
      announcement_pill: fd.get('announcement_pill').trim(),
      announcement_text: fd.get('announcement_text').trim(),
      announcement_link_label: fd.get('announcement_link_label').trim(),
      announcement_link_url: fd.get('announcement_link_url').trim(),
      studio_badge_text: fd.get('studio_badge_text').trim() || 'Purwokerto'
    };
    const { error: saveErr } = await supabase.from('site_settings').upsert(payload);
    if (saveErr) showToast(saveErr.message, 'error');
    else showToast('Pengaturan website berhasil disimpan!');
  });
}

/* ============================================================================
 * 12. PAGE SECTIONS (Pendekatan, Keunggulan, Kemitraan, Free Trial) & THEME
 * ========================================================================== */
async function fetchPageSection(id) {
  const { data, error } = await supabase.from('page_sections').select('*').eq('id', id).maybeSingle();
  if (error) showToast(error.message, 'error');
  return data || { id, section_tag: '', heading: '', description: '', extra_json: {} };
}

async function savePageSection(id, payload) {
  const { error } = await supabase.from('page_sections').upsert({ id, ...payload });
  if (error) {
    showToast(error.message, 'error');
    return false;
  }
  showToast('Perubahan berhasil disimpan!');
  return true;
}

async function renderPendekatanSection() {
  const sec = await fetchPageSection('pendekatan');
  const extra = sec.extra_json || {};
  const steps = Array.isArray(extra.steps) ? extra.steps : [];

  const stepsHtml = [0, 1, 2, 3, 4]
    .map((idx) => {
      const s = steps[idx] || { number: `0${idx + 1}`, title: '', subtitle: '', description: '', color: 'blue' };
      return `
        <div class="cms-card" style="background:#F8FAFC;margin-bottom:12px;">
          <strong style="display:block;margin-bottom:10px;color:#102D59;">Tahap ${idx + 1}</strong>
          <div class="cms-form-grid">
            <div class="cms-field"><label>Nomor</label><input type="text" data-step-num="${idx}" value="${escapeHtml(s.number || `0${idx + 1}`)}"></div>
            <div class="cms-field"><label>Judul Tahap</label><input type="text" data-step-title="${idx}" value="${escapeHtml(s.title || '')}"></div>
            <div class="cms-field"><label>Subjudul</label><input type="text" data-step-sub="${idx}" value="${escapeHtml(s.subtitle || '')}"></div>
            <div class="cms-field"><label>Warna Badge</label>
              <select data-step-color="${idx}">
                ${['blue', 'orange', 'emerald', 'amber'].map((c) => `<option value="${c}" ${s.color === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div class="cms-field full"><label>Deskripsi</label><textarea data-step-desc="${idx}" rows="2">${escapeHtml(s.description || '')}</textarea></div>
          </div>
        </div>`;
    })
    .join('');

  cmsContentArea.innerHTML = `
    <form class="cms-card" id="pendekatanForm">
      <div class="cms-card-header"><h2>Konten Pendekatan Belajar</h2></div>
      <div class="cms-form-grid">
        <div class="cms-field"><label>Tag Section</label><input type="text" id="pTag" value="${escapeHtml(sec.section_tag)}"></div>
        <div class="cms-field"><label>Judul Workflow</label><input type="text" id="pWfTitle" value="${escapeHtml(extra.workflow_title || '')}"></div>
        <div class="cms-field full"><label>Heading Utama</label><input type="text" id="pHeading" value="${escapeHtml(sec.heading)}"></div>
        <div class="cms-field full"><label>Deskripsi Section</label><textarea id="pDesc">${escapeHtml(sec.description)}</textarea></div>
      </div>
      <div style="margin-top:16px;">${stepsHtml}</div>
      <div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Pendekatan</button>
      </div>
    </form>
  `;

  document.getElementById('pendekatanForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updatedSteps = [0, 1, 2, 3, 4].map((idx) => ({
      number: document.querySelector(`[data-step-num="${idx}"]`).value.trim(),
      title: document.querySelector(`[data-step-title="${idx}"]`).value.trim(),
      subtitle: document.querySelector(`[data-step-sub="${idx}"]`).value.trim(),
      color: document.querySelector(`[data-step-color="${idx}"]`).value,
      description: document.querySelector(`[data-step-desc="${idx}"]`).value.trim()
    }));
    await savePageSection('pendekatan', {
      section_tag: document.getElementById('pTag').value.trim(),
      heading: document.getElementById('pHeading').value.trim(),
      description: document.getElementById('pDesc').value.trim(),
      extra_json: { workflow_title: document.getElementById('pWfTitle').value.trim(), steps: updatedSteps }
    });
  });
}

async function renderKeunggulanSection() {
  const sec = await fetchPageSection('keunggulan');
  const extra = sec.extra_json || {};
  const strengths = Array.isArray(extra.strengths) ? extra.strengths : [];

  const itemsHtml = [0, 1, 2, 3, 4, 5]
    .map((idx) => {
      const item = strengths[idx] || { title: '', description: '' };
      return `
        <div class="cms-card" style="background:#F8FAFC;margin-bottom:10px;">
          <strong style="display:block;margin-bottom:8px;color:#102D59;">Keunggulan #${idx + 1}</strong>
          <div class="cms-form-grid">
            <div class="cms-field full"><label>Judul</label><input type="text" data-str-title="${idx}" value="${escapeHtml(item.title || '')}"></div>
            <div class="cms-field full"><label>Deskripsi</label><textarea data-str-desc="${idx}" rows="2">${escapeHtml(item.description || '')}</textarea></div>
          </div>
        </div>`;
    })
    .join('');

  cmsContentArea.innerHTML = `
    <form class="cms-card" id="keunggulanForm">
      <div class="cms-card-header"><h2>Konten Keunggulan &amp; Outcomes</h2></div>
      <div class="cms-form-grid">
        <div class="cms-field"><label>Tag Section</label><input type="text" id="kTag" value="${escapeHtml(sec.section_tag)}"></div>
        <div class="cms-field"><label>Sub-heading Daftar</label><input type="text" id="kSubHead" value="${escapeHtml(extra.strengths_heading || '')}"></div>
        <div class="cms-field full"><label>Heading Utama</label><input type="text" id="kHeading" value="${escapeHtml(sec.heading)}"></div>
        <div class="cms-field full"><label>Deskripsi Section</label><textarea id="kDesc">${escapeHtml(sec.description)}</textarea></div>
      </div>
      <div style="margin-top:16px;">${itemsHtml}</div>
      <div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Keunggulan</button>
      </div>
    </form>
  `;

  document.getElementById('keunggulanForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updatedStrengths = [0, 1, 2, 3, 4, 5].map((idx) => ({
      title: document.querySelector(`[data-str-title="${idx}"]`).value.trim(),
      description: document.querySelector(`[data-str-desc="${idx}"]`).value.trim()
    }));
    await savePageSection('keunggulan', {
      section_tag: document.getElementById('kTag').value.trim(),
      heading: document.getElementById('kHeading').value.trim(),
      description: document.getElementById('kDesc').value.trim(),
      extra_json: { strengths_heading: document.getElementById('kSubHead').value.trim(), strengths: updatedStrengths }
    });
  });
}

async function renderKemitraanSection() {
  const sec = await fetchPageSection('kemitraan');
  const extra = sec.extra_json || {};
  const categories = Array.isArray(extra.categories) ? extra.categories : [];
  const steps = Array.isArray(extra.steps) ? extra.steps : [];

  const catHtml = [0, 1, 2, 3, 4, 5]
    .map((idx) => {
      const c = categories[idx] || { icon: '🤝', title: '', description: '' };
      return `
        <div class="cms-card" style="background:#F8FAFC;margin-bottom:10px;">
          <strong style="display:block;margin-bottom:8px;color:#102D59;">Kategori Mitra #${idx + 1}</strong>
          <div class="cms-form-grid">
            <div class="cms-field"><label>Icon / Emoji</label><input type="text" data-cat-icon="${idx}" value="${escapeHtml(c.icon || '')}"></div>
            <div class="cms-field"><label>Judul Kategori</label><input type="text" data-cat-title="${idx}" value="${escapeHtml(c.title || '')}"></div>
            <div class="cms-field full"><label>Deskripsi</label><textarea data-cat-desc="${idx}" rows="2">${escapeHtml(c.description || '')}</textarea></div>
          </div>
        </div>`;
    })
    .join('');

  const wfHtml = [0, 1, 2, 3, 4]
    .map((idx) => {
      const s = steps[idx] || { badge: `Langkah ${idx + 1}`, title: '', description: '' };
      return `
        <div class="cms-card" style="background:#F8FAFC;margin-bottom:10px;">
          <div class="cms-form-grid">
            <div class="cms-field"><label>Badge</label><input type="text" data-pw-badge="${idx}" value="${escapeHtml(s.badge || '')}"></div>
            <div class="cms-field"><label>Judul Langkah</label><input type="text" data-pw-title="${idx}" value="${escapeHtml(s.title || '')}"></div>
            <div class="cms-field full"><label>Deskripsi</label><textarea data-pw-desc="${idx}" rows="2">${escapeHtml(s.description || '')}</textarea></div>
          </div>
        </div>`;
    })
    .join('');

  cmsContentArea.innerHTML = `
    <form class="cms-card" id="kemitraanForm">
      <div class="cms-card-header"><h2>Konten Kolaborasi &amp; Kemitraan</h2></div>
      <div class="cms-form-grid">
        <div class="cms-field"><label>Tag Section</label><input type="text" id="kmTag" value="${escapeHtml(sec.section_tag)}"></div>
        <div class="cms-field"><label>Judul Alur Kemitraan</label><input type="text" id="kmWfTitle" value="${escapeHtml(extra.workflow_title || '')}"></div>
        <div class="cms-field full"><label>Heading Utama</label><input type="text" id="kmHeading" value="${escapeHtml(sec.heading)}"></div>
        <div class="cms-field full"><label>Deskripsi Section</label><textarea id="kmDesc">${escapeHtml(sec.description)}</textarea></div>
        <div class="cms-field"><label>Label Tombol CTA</label><input type="text" id="kmCtaLabel" value="${escapeHtml(extra.cta_label || '')}"></div>
        <div class="cms-field"><label>Pesan WhatsApp Kemitraan</label><input type="text" id="kmCtaMsg" value="${escapeHtml(extra.cta_message || '')}"></div>
      </div>
      <h3 style="margin:18px 0 10px;font-size:15px;color:#102D59;">6 Kategori Mitra</h3>
      ${catHtml}
      <h3 style="margin:18px 0 10px;font-size:15px;color:#102D59;">5 Langkah Alur Kemitraan</h3>
      ${wfHtml}
      <div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Kemitraan</button>
      </div>
    </form>
  `;

  document.getElementById('kemitraanForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updatedCats = [0, 1, 2, 3, 4, 5].map((idx) => ({
      icon: document.querySelector(`[data-cat-icon="${idx}"]`).value.trim(),
      title: document.querySelector(`[data-cat-title="${idx}"]`).value.trim(),
      description: document.querySelector(`[data-cat-desc="${idx}"]`).value.trim()
    }));
    const updatedSteps = [0, 1, 2, 3, 4].map((idx) => ({
      badge: document.querySelector(`[data-pw-badge="${idx}"]`).value.trim(),
      title: document.querySelector(`[data-pw-title="${idx}"]`).value.trim(),
      description: document.querySelector(`[data-pw-desc="${idx}"]`).value.trim()
    }));
    await savePageSection('kemitraan', {
      section_tag: document.getElementById('kmTag').value.trim(),
      heading: document.getElementById('kmHeading').value.trim(),
      description: document.getElementById('kmDesc').value.trim(),
      extra_json: {
        workflow_title: document.getElementById('kmWfTitle').value.trim(),
        cta_label: document.getElementById('kmCtaLabel').value.trim(),
        cta_message: document.getElementById('kmCtaMsg').value.trim(),
        categories: updatedCats,
        steps: updatedSteps
      }
    });
  });
}

async function renderTrialSection() {
  const sec = await fetchPageSection('trial');
  const extra = sec.extra_json || {};
  const benefits = Array.isArray(extra.benefits) ? extra.benefits : [];

  const benHtml = [0, 1, 2]
    .map((idx) => {
      const b = benefits[idx] || { icon: '🎯', icon_class: 'icon-blue', title: '', description: '' };
      return `
        <div class="cms-card" style="background:#F8FAFC;margin-bottom:10px;">
          <strong style="display:block;margin-bottom:8px;color:#102D59;">Keuntungan Free Trial #${idx + 1}</strong>
          <div class="cms-form-grid">
            <div class="cms-field"><label>Icon / Emoji</label><input type="text" data-tb-icon="${idx}" value="${escapeHtml(b.icon || '')}"></div>
            <div class="cms-field"><label>Judul</label><input type="text" data-tb-title="${idx}" value="${escapeHtml(b.title || '')}"></div>
            <div class="cms-field full"><label>Deskripsi</label><textarea data-tb-desc="${idx}" rows="2">${escapeHtml(b.description || '')}</textarea></div>
          </div>
        </div>`;
    })
    .join('');

  cmsContentArea.innerHTML = `
    <form class="cms-card" id="trialForm">
      <div class="cms-card-header"><h2>Konten Halaman Free Trial</h2></div>
      <div class="cms-form-grid">
        <div class="cms-field full"><label>Badge Pill Atas</label><input type="text" id="trTag" value="${escapeHtml(sec.section_tag)}"></div>
        <div class="cms-field full"><label>Heading Utama</label><input type="text" id="trHeading" value="${escapeHtml(sec.heading)}"></div>
        <div class="cms-field full"><label>Deskripsi</label><textarea id="trDesc">${escapeHtml(sec.description)}</textarea></div>
      </div>
      <div style="margin-top:16px;">${benHtml}</div>
      <div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Free Trial</button>
      </div>
    </form>
  `;

  document.getElementById('trialForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const updatedBenefits = [0, 1, 2].map((idx) => ({
      icon: document.querySelector(`[data-tb-icon="${idx}"]`).value.trim(),
      icon_class: (benefits[idx] && benefits[idx].icon_class) || 'icon-blue',
      title: document.querySelector(`[data-tb-title="${idx}"]`).value.trim(),
      description: document.querySelector(`[data-tb-desc="${idx}"]`).value.trim()
    }));
    await savePageSection('trial', {
      section_tag: document.getElementById('trTag').value.trim(),
      heading: document.getElementById('trHeading').value.trim(),
      description: document.getElementById('trDesc').value.trim(),
      extra_json: { benefits: updatedBenefits }
    });
  });
}

async function renderThemeSection() {
  const sec = await fetchPageSection('theme');
  const t = sec.extra_json || {};

  cmsContentArea.innerHTML = `
    <form class="cms-card" id="themeForm">
      <div class="cms-card-header">
        <h2>Tampilan, Warna &amp; Logo Website</h2>
        <button type="button" id="resetThemeBtn" class="cms-btn cms-btn-secondary cms-btn-sm">Reset Default</button>
      </div>
      <div class="cms-form-grid">
        <div class="cms-field">
          <label>Warna Utama (--primary)</label>
          <input type="color" id="thPrimary" value="${escapeHtml(t.primary_color || '#0056FF')}" style="height:44px;padding:4px;">
        </div>
        <div class="cms-field">
          <label>Warna Aksen Oranye (--accent-orange)</label>
          <input type="color" id="thOrange" value="${escapeHtml(t.accent_orange || '#FF6B00')}" style="height:44px;padding:4px;">
        </div>
        <div class="cms-field">
          <label>Warna Aksen Kuning (--accent-yellow)</label>
          <input type="color" id="thYellow" value="${escapeHtml(t.accent_yellow || '#FFB800')}" style="height:44px;padding:4px;">
        </div>
        <div class="cms-field">
          <label>Warna Navy Gelap (--navy-deep)</label>
          <input type="color" id="thNavy" value="${escapeHtml(t.navy_deep || '#102D59')}" style="height:44px;padding:4px;">
        </div>
        ${renderMediaUploaderHtml('thLogo', t.logo_url || '/assets/images/logo-coding-first.png', 'Logo Website (Navbar & Footer)')}
      </div>
      <div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button type="submit" class="cms-btn cms-btn-primary">Simpan Tampilan</button>
      </div>
    </form>
  `;

  bindMediaUploader('thLogo');

  document.getElementById('resetThemeBtn').addEventListener('click', () => {
    document.getElementById('thPrimary').value = '#0056FF';
    document.getElementById('thOrange').value = '#FF6B00';
    document.getElementById('thYellow').value = '#FFB800';
    document.getElementById('thNavy').value = '#102D59';
    document.getElementById('thLogo_url').value = '/assets/images/logo-coding-first.png';
    document.getElementById('thLogo_preview').src = '/assets/images/logo-coding-first.png';
  });

  document.getElementById('themeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await savePageSection('theme', {
      section_tag: 'Tampilan & Warna Website',
      heading: 'Tema Visual Coding First Purwokerto',
      description: 'Atur warna utama, warna aksen, dan logo website secara dinamis.',
      extra_json: {
        primary_color: document.getElementById('thPrimary').value,
        accent_orange: document.getElementById('thOrange').value,
        accent_yellow: document.getElementById('thYellow').value,
        navy_deep: document.getElementById('thNavy').value,
        logo_url: document.getElementById('thLogo_url').value.trim() || '/assets/images/logo-coding-first.png'
      }
    });
  });
}

/* ============================================================================
 * NAVIGATION & INITIALIZATION
 * ========================================================================== */
const RENDERERS = {
  dashboard: renderDashboard,
  navbar: renderNavbarSection,
  hero: renderHeroSection,
  programs: renderProgramsSection,
  pricing: renderPricingSection,
  about: renderAboutSection,
  vision: renderVisionValuesSection,
  pendekatan: renderPendekatanSection,
  services: renderServicesSection,
  keunggulan: renderKeunggulanSection,
  gallery: renderGallerySection,
  kemitraan: renderKemitraanSection,
  trial: renderTrialSection,
  contact: renderContactSection,
  footer: renderFooterSection,
  theme: renderThemeSection,
  settings: renderSettingsSection
};

async function renderSection(name) {
  activeSection = name;
  cmsPageTitle.textContent = SECTION_TITLES[name] || 'Dashboard';
  cmsContentArea.innerHTML = '<div class="cms-card">Memuat data...</div>';
  const fn = RENDERERS[name] || renderDashboard;
  await fn();
}

function switchSection(name) {
  document.querySelectorAll('.cms-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === name);
  });
  cmsSidebar.classList.remove('open');
  renderSection(name);
}

async function bootAdmin() {
  supabase = await getSupabaseClient();
  const access = await verifyAdminAccess(supabase);

  if (!access.authorized) {
    if (supabase && access.session) {
      await supabase.auth.signOut();
    }
    window.location.replace('/admin/login/');
    return;
  }

  adminEmailLabel.textContent = access.adminProfile?.email || access.session?.user?.email || 'Admin';
  authGateSplash.classList.add('hidden');
  cmsShell.classList.remove('hidden');

  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      window.location.replace('/admin/login/');
    }
  });

  document.getElementById('cmsSidebarNav').addEventListener('click', (e) => {
    const btn = e.target.closest('.cms-nav-btn');
    if (btn) switchSection(btn.dataset.section);
  });

  sidebarToggleBtn.addEventListener('click', () => {
    cmsSidebar.classList.toggle('open');
  });

  logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.replace('/admin/login/');
  });

  await renderSection('dashboard');
}

bootAdmin();
