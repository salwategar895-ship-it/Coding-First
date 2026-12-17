/**
 * ==========================================================================
 * CODING FIRST PURWOKERTO - OFFICIAL JAVASCRIPT
 * "Your Future Education" | "Learning Today, Creating Tomorrow"
 * Multi-Page Router (History API + Page Transitions), WhatsApp/Email Forms,
 * Filter Program & Interaktivitas Maskot/Galeri
 * ==========================================================================
 */

const ROUTE_DEFINITIONS = [
  {
    pageId: 'beranda',
    path: '/',
    aliases: ['/', '/index.html', '/beranda'],
    hashes: ['#beranda'],
    title: 'Coding First Purwokerto - Program Kursus & Rincian Harga | Coding, Robotik, Calistung, English'
  },
  {
    pageId: 'profil',
    path: '/profil',
    aliases: ['/profil', '/profil-singkat'],
    hashes: ['#profil'],
    title: 'Profil Singkat - Coding First Purwokerto'
  },
  {
    pageId: 'visi-misi',
    path: '/visi-nilai',
    aliases: ['/visi-nilai', '/visi-misi'],
    hashes: ['#visi-misi'],
    title: 'Visi, Misi & Nilai Utama - Coding First Purwokerto'
  },
  {
    pageId: 'program',
    path: '/program',
    aliases: ['/program', '/program-harga'],
    hashes: ['#program'],
    title: 'Program Kursus & Rincian Harga - Coding First Purwokerto'
  },
  {
    pageId: 'pendekatan',
    path: '/pendekatan',
    aliases: ['/pendekatan'],
    hashes: ['#pendekatan'],
    title: 'Pendekatan Pembelajaran - Coding First Purwokerto'
  },
  {
    pageId: 'layanan',
    path: '/layanan',
    aliases: ['/layanan'],
    hashes: ['#layanan'],
    title: 'Bentuk Layanan - Coding First Purwokerto'
  },
  {
    pageId: 'keunggulan',
    path: '/keunggulan',
    aliases: ['/keunggulan'],
    hashes: ['#keunggulan'],
    title: 'Mengapa Coding First? Keunggulan & Outcomes - Coding First Purwokerto'
  },
  {
    pageId: 'dokumentasi',
    path: '/dokumentasi',
    aliases: ['/dokumentasi'],
    hashes: ['#dokumentasi'],
    title: 'Dokumentasi & Galeri Nyata - Coding First Purwokerto'
  },
  {
    pageId: 'kemitraan',
    path: '/kemitraan',
    aliases: ['/kemitraan'],
    hashes: ['#kemitraan'],
    title: 'Kolaborasi & Kemitraan - Coding First Purwokerto'
  },
  {
    pageId: 'trial',
    path: '/trial',
    aliases: ['/trial', '/free-trial', '/daftar-trial'],
    hashes: ['#trial'],
    title: 'Daftar Free Trial Gratis - Coding First Purwokerto'
  },
  {
    pageId: 'kontak',
    path: '/kontak',
    aliases: ['/kontak'],
    hashes: ['#kontak'],
    title: 'Komitmen & Kontak Resmi - Coding First Purwokerto'
  }
];

function resolveRouteTarget(rawHref) {
  if (!rawHref) return null;
  const trimmed = String(rawHref).trim();

  // Abaikan skema eksternal, mailto, tel, atau javascript:
  if (/^(mailto:|tel:|javascript:)/i.test(trimmed)) return null;

  // Cek hash murni (#profil, #program, dll.)
  if (trimmed.startsWith('#')) {
    const hashLower = trimmed.toLowerCase();
    return ROUTE_DEFINITIONS.find((r) => r.hashes.includes(hashLower)) || null;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(trimmed, window.location.origin);
  } catch (e) {
    return null;
  }

  // Abaikan URL eksternal
  if (parsedUrl.origin !== window.location.origin) return null;

  // Jangan intercept rute panel Admin
  if (/^\/admin(\/|$)/i.test(parsedUrl.pathname)) return null;

  const cleanPath = (parsedUrl.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
  const byPath = ROUTE_DEFINITIONS.find((r) => r.aliases.includes(cleanPath));
  if (byPath) {
    // Jika masuk lewat "/" beserta hash legacy seperti "/#program"
    if (cleanPath === '/' && parsedUrl.hash) {
      const hashRoute = ROUTE_DEFINITIONS.find((r) => r.hashes.includes(parsedUrl.hash.toLowerCase()));
      if (hashRoute) return hashRoute;
    }
    return byPath;
  }

  return null;
}

window.resolveCodingFirstRoute = resolveRouteTarget;

/**
 * Global helper: Dipanggil oleh tombol "Coba Free Trial Kelas Ini" pada setiap kartu program
 * Berpindah ke halaman /trial, mengisi dropdown pilihan kursus otomatis, & fokus input nama siswa
 */
window.selectTrialProgram = function (programIdentifier) {
  if (typeof window.navigateToPage === 'function') {
    window.navigateToPage('/trial');
  }

  const selectElem = document.getElementById('programInterest');
  if (selectElem && programIdentifier) {
    const cleanId = String(programIdentifier).toLowerCase();

    // Cek kecocokan keyword utama: coding, robotik, calistung, english, microsoft, jurnalistik
    const keywords = ['coding', 'robotik', 'calistung', 'english', 'microsoft', 'jurnalistik'];
    let targetKeyword = '';
    for (let i = 0; i < keywords.length; i++) {
      if (cleanId.includes(keywords[i])) {
        targetKeyword = keywords[i];
        break;
      }
    }

    for (let i = 0; i < selectElem.options.length; i++) {
      const optVal = selectElem.options[i].value.toLowerCase();
      if ((targetKeyword && optVal.includes(targetKeyword)) || optVal.includes(cleanId)) {
        selectElem.selectedIndex = i;
        break;
      }
    }

    // Feedback visual transisi warna brand Coding First
    selectElem.style.transition = 'all 0.3s ease';
    selectElem.style.borderColor = '#0876C9';
    selectElem.style.boxShadow = '0 0 0 4px rgba(8, 118, 201, 0.25)';
    setTimeout(function () {
      selectElem.style.borderColor = '';
      selectElem.style.boxShadow = '';
    }, 2400);
  }

  const studentNameInput = document.getElementById('studentName');
  if (studentNameInput) {
    setTimeout(function () {
      studentNameInput.focus();
    }, 400);
  }
};

function initCodingFirstPublicSite() {
  'use strict';

  // Kontak Resmi Coding First Purwokerto (dapat diperbarui dinamis via Supabase CMS)
  window.__CODING_FIRST_CONTACT__ = window.__CODING_FIRST_CONTACT__ || {
    whatsapp: '6287769678988', // 0877-6967-8988
    email: 'codingfirst.id@gmail.com'
  };

  function getAdminWhatsApp() {
    return (window.__CODING_FIRST_CONTACT__ && window.__CODING_FIRST_CONTACT__.whatsapp) || '6287769678988';
  }

  function getAdminEmail() {
    return (window.__CODING_FIRST_CONTACT__ && window.__CODING_FIRST_CONTACT__.email) || 'codingfirst.id@gmail.com';
  }

  /* --------------------------------------------------------------------------
   * 1. Navigasi Mobile (Hamburger Toggle & Auto-Close)
   * ----------------------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navbar = document.getElementById('navbar');

  function getNavLinks() {
    return document.querySelectorAll('.nav-link');
  }

  function closeAllDropdowns(exceptDropdown = null) {
    document.querySelectorAll('.nav-dropdown.open').forEach(function (dd) {
      if (dd !== exceptDropdown) {
        dd.classList.remove('open');
        const btn = dd.querySelector('.nav-dropdown-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('active');
      if (isExpanded) closeAllDropdowns();
    });

    navMenu.addEventListener('click', function (event) {
      const dropdownBtn = event.target.closest('.nav-dropdown-toggle');
      if (dropdownBtn) {
        event.preventDefault();
        const dropdown = dropdownBtn.closest('.nav-dropdown');
        const willOpen = !dropdown.classList.contains('open');
        closeAllDropdowns(willOpen ? dropdown : null);
        dropdown.classList.toggle('open', willOpen);
        dropdownBtn.setAttribute('aria-expanded', String(willOpen));
        return;
      }

      if (event.target.closest('.nav-link')) {
        closeAllDropdowns();
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('click', function (event) {
      if (navbar && !navbar.contains(event.target)) {
        closeAllDropdowns();
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeAllDropdowns();
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 2. Sticky Navbar Shadow Effect on Scroll
   * ----------------------------------------------------------------------- */
  window.addEventListener('scroll', function () {
    if (!navbar) return;
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /* --------------------------------------------------------------------------
   * 3. Multi-Page Router (History API, Transisi Halaman & Active Navigation)
   * ----------------------------------------------------------------------- */
  let currentActiveRoute = null;

  function syncActiveNavState(routeObj) {
    const activeRoute = routeObj || currentActiveRoute || resolveRouteTarget(window.location.pathname + window.location.hash) || ROUTE_DEFINITIONS[0];
    const allNavLinks = document.querySelectorAll('.nav-link, .footer-legal a');

    allNavLinks.forEach(function (link) {
      const targetHref = link.getAttribute('data-route') || link.getAttribute('href');
      const linkRoute = resolveRouteTarget(targetHref);
      if (linkRoute && linkRoute.pageId === activeRoute.pageId) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    document.querySelectorAll('.nav-dropdown').forEach(function (dd) {
      dd.classList.toggle('has-active', Boolean(dd.querySelector('.nav-link.active')));
    });
  }

  function activatePage(rawTarget, options) {
    const opts = options || {};
    const resolved = resolveRouteTarget(rawTarget) || ROUTE_DEFINITIONS[0];
    const sections = document.querySelectorAll('main > section[data-page]');
    const targetSection = document.querySelector(`main > section[data-page="${resolved.pageId}"]`);

    if (!targetSection) return;

    const isSamePage = currentActiveRoute && currentActiveRoute.pageId === resolved.pageId;
    currentActiveRoute = resolved;

    if (!opts.skipHistory) {
      const currentClean = (window.location.pathname || '/').replace(/\/+$/, '').toLowerCase() || '/';
      if (opts.replace) {
        if (currentClean !== resolved.path || window.location.hash) {
          window.history.replaceState({ pageId: resolved.pageId }, resolved.title, resolved.path);
        }
      } else if (currentClean !== resolved.path) {
        window.history.pushState({ pageId: resolved.pageId }, resolved.title, resolved.path);
      }
    }

    document.documentElement.classList.add('js-multipage');
    document.documentElement.setAttribute('data-active-page', resolved.pageId);

    // Re-trigger smooth entrance transition when changing pages
    if (!isSamePage || opts.forceAnimate) {
      sections.forEach(function (sec) {
        sec.classList.remove('page-active');
      });
      void targetSection.offsetWidth;
      targetSection.classList.add('page-active');
    }

    // Perbarui judul tab browser sesuai halaman aktif
    if (resolved.pageId === 'beranda' && window.__CMS_SITE_TITLE__) {
      document.title = window.__CMS_SITE_TITLE__;
    } else {
      document.title = resolved.title;
    }

    syncActiveNavState(resolved);

    // Tutup menu mobile setelah berpindah halaman
    if (navMenu && navToggle) {
      navMenu.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    }

    if (!opts.skipScroll) {
      window.scrollTo({
        top: 0,
        behavior: opts.instant ? 'auto' : 'smooth'
      });
    }
  }

  window.navigateToPage = function (targetHref, options) {
    activatePage(targetHref, options);
  };

  window.getCurrentPageRoute = function () {
    return currentActiveRoute || resolveRouteTarget(window.location.pathname + window.location.hash) || ROUTE_DEFINITIONS[0];
  };

  // Delegasi klik seluruh link navigasi & CTA internal antar-halaman
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) return;

    // Biarkan selectTrialProgram menangani navigasi + preselect dropdown jika ada
    const inlineOnclick = anchor.getAttribute('onclick') || '';
    if (inlineOnclick.includes('selectTrialProgram')) return;

    const rawHref = anchor.getAttribute('href');
    const targetRoute = resolveRouteTarget(rawHref);
    if (!targetRoute) return;

    event.preventDefault();
    activatePage(targetRoute.path, { instant: false });
  });

  // Tangani tombol Back/Forward browser
  window.addEventListener('popstate', function () {
    const target = window.location.pathname + window.location.hash;
    activatePage(target, { skipHistory: true, instant: true });
  });

  // Tangani perubahan hash manual jika pengguna mengetik #profil di URL bar
  window.addEventListener('hashchange', function () {
    if (window.location.hash) {
      const hashRoute = resolveRouteTarget(window.location.hash);
      if (hashRoute) {
        activatePage(hashRoute.path, { replace: true, instant: false });
      }
    }
  });

  // Inisialisasi halaman aktif berdasarkan URL saat pertama kali dibuka / di-refresh
  activatePage(window.location.pathname + window.location.hash, {
    replace: true,
    skipScroll: true,
    forceAnimate: true
  });

  /* --------------------------------------------------------------------------
   * 4. Filter Kategori Program Kursus (Semua, Teknologi, Bahasa, Calistung)
   * ----------------------------------------------------------------------- */
  const progFilterContainer = document.querySelector('.program-category-filter');

  function applyProgramFilter(category) {
    const courseCards = document.querySelectorAll('.course-card');
    courseCards.forEach(function (card) {
      const cardCategory = card.getAttribute('data-category');
      if (category === 'all' || cardCategory === category) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (progFilterContainer) {
    progFilterContainer.addEventListener('click', function (event) {
      const btn = event.target.closest('.prog-filter-btn');
      if (!btn) return;
      const category = btn.getAttribute('data-category');
      document.querySelectorAll('.prog-filter-btn').forEach(function (b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      applyProgramFilter(category);
    });
  }

  /* --------------------------------------------------------------------------
   * 5. Form Pendaftaran Free Trial Online (WhatsApp & Email Integrasi)
   * ----------------------------------------------------------------------- */
  const freeTrialForm = document.getElementById('freeTrialForm');
  const trialAlertSuccess = document.getElementById('trialAlertSuccess');
  const trialAlertValidation = document.getElementById('trialAlertValidation');
  const trialValidationMsg = document.getElementById('trialValidationMsg');
  const btnSubmitEmail = document.getElementById('btnSubmitEmail');

  function getTrialData() {
    const consentEl = document.querySelector('input[name="documentationConsent"]:checked');
    return {
      studentName: document.getElementById('studentName').value.trim(),
      studentAge: document.getElementById('studentAge').value.trim(),
      parentName: document.getElementById('parentName').value.trim(),
      whatsappNumber: document.getElementById('whatsappNumber').value.trim(),
      programInterest: document.getElementById('programInterest').value,
      classMode: document.getElementById('classMode').value,
      preferredSchedule: document.getElementById('preferredSchedule').value,
      documentationConsent: consentEl ? consentEl.value : '',
      notes: document.getElementById('notes').value.trim() || 'Tidak ada catatan khusus'
    };
  }

  function showValidationError(msg, targetInputId) {
    if (trialAlertSuccess) trialAlertSuccess.classList.add('hidden');
    if (trialAlertValidation && trialValidationMsg) {
      trialValidationMsg.textContent = msg;
      trialAlertValidation.classList.remove('hidden');
      trialAlertValidation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      alert(msg);
    }
    if (targetInputId) {
      const el = document.getElementById(targetInputId);
      if (el) {
        el.focus();
        el.style.borderColor = '#FF6B00';
        setTimeout(function () {
          el.style.borderColor = '';
        }, 2200);
      }
    }
  }

  function validateTrialData(data) {
    if (!data.studentName) {
      showValidationError('Mohon masukkan nama lengkap anak tercinta.', 'studentName');
      return false;
    }
    if (!data.studentAge) {
      showValidationError('Mohon masukkan usia atau kelas sekolah anak.', 'studentAge');
      return false;
    }
    if (!data.parentName) {
      showValidationError('Mohon masukkan nama orang tua atau wali.', 'parentName');
      return false;
    }
    if (!data.whatsappNumber) {
      showValidationError('Mohon masukkan nomor WhatsApp aktif yang dapat dihubungi.', 'whatsappNumber');
      return false;
    }
    if (!data.programInterest) {
      showValidationError('Mohon pilih salah satu program kursus yang diminati.', 'programInterest');
      return false;
    }
    if (!data.preferredSchedule) {
      showValidationError('Mohon pilih hari belajar yang diinginkan (Senin – Sabtu).', 'preferredSchedule');
      return false;
    }
    if (!data.documentationConsent) {
      showValidationError('Mohon pilih izin dokumentasi Coding First (Izinkan atau Tidak Izinkan).', 'docConsentAllow');
      return false;
    }
    if (trialAlertValidation) {
      trialAlertValidation.classList.add('hidden');
    }
    return true;
  }

  // A. Submit via WhatsApp API
  if (freeTrialForm) {
    freeTrialForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const data = getTrialData();
      if (!validateTrialData(data)) return;

      const waMessage = 
`*PENDAFTARAN FREE TRIAL - CODING FIRST PURWOKERTO*
_Your Future Education_

Halo Admin Coding First Purwokerto, saya ingin mendaftarkan putra/putri saya untuk sesi Free Trial 60 Menit:

👤 *Nama Siswa:* ${data.studentName}
🎂 *Usia / Kelas:* ${data.studentAge}
👨‍👩‍👧 *Nama Orang Tua/Wali:* ${data.parentName}
📱 *No. WhatsApp:* ${data.whatsappNumber}
🚀 *Program Pilihan:* ${data.programInterest}
🏫 *Format Kelas:* ${data.classMode}
📅 *Pilihan Hari Belajar:* ${data.preferredSchedule}
📸 *Izin Dokumentasi:* ${data.documentationConsent}
📝 *Catatan Tambahan:* ${data.notes}

Mohon konfirmasi jadwal dan ketersediaan slot kelas terdekat. Terima kasih!`;

      const encodedMessage = encodeURIComponent(waMessage);
      const waUrl = `https://wa.me/${getAdminWhatsApp()}?text=${encodedMessage}`;

      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (trialAlertValidation) {
        trialAlertValidation.classList.add('hidden');
      }

      if (trialAlertSuccess) {
        trialAlertSuccess.classList.remove('hidden');
        trialAlertSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      setTimeout(function () {
        freeTrialForm.reset();
      }, 2500);
    });
  }

  // B. Submit via Email Cadangan
  if (btnSubmitEmail) {
    btnSubmitEmail.addEventListener('click', function () {
      const data = getTrialData();
      if (!validateTrialData(data)) return;

      const emailSubject = encodeURIComponent(`Pendaftaran Free Trial Coding First Purwokerto - ${data.studentName}`);
      const emailBody = encodeURIComponent(
`Halo Tim Coding First Purwokerto,

Saya bermaksud mendaftarkan putra/putri saya untuk sesi Free Trial:
- Nama Siswa: ${data.studentName}
- Usia / Kelas: ${data.studentAge}
- Nama Orang Tua: ${data.parentName}
- No. WhatsApp: ${data.whatsappNumber}
- Program Pilihan: ${data.programInterest}
- Format Kelas: ${data.classMode}
- Pilihan Hari Belajar: ${data.preferredSchedule}
- Izin Dokumentasi: ${data.documentationConsent}
- Catatan Khusus: ${data.notes}

Mohon konfirmasi jadwal kelas terdekat.

Salam hangat,
${data.parentName}`
      );

      const mailtoUrl = `mailto:${getAdminEmail()}?subject=${emailSubject}&body=${emailBody}`;
      window.location.href = mailtoUrl;

      if (trialAlertValidation) {
        trialAlertValidation.classList.add('hidden');
      }

      if (trialAlertSuccess) {
        trialAlertSuccess.classList.remove('hidden');
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 6. Form Kontak Cepat (General Contact Form)
   * ----------------------------------------------------------------------- */
  const generalContactForm = document.getElementById('generalContactForm');
  const generalContactSuccess = document.getElementById('generalContactSuccess');

  if (generalContactForm) {
    generalContactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = document.getElementById('contactFullName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const phone = document.getElementById('contactPhone').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      const waText = 
`*PESAN / KEMITRAAN - CODING FIRST PURWOKERTO*
- *Nama:* ${name}
- *Email:* ${email}
- *No. WhatsApp:* ${phone}
- *Isi Pesan / Kolaborasi:*
${message}`;

      const waUrl = `https://wa.me/${getAdminWhatsApp()}?text=${encodeURIComponent(waText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (generalContactSuccess) {
        generalContactSuccess.classList.remove('hidden');
      }

      generalContactForm.reset();

      setTimeout(function () {
        if (generalContactSuccess) {
          generalContactSuccess.classList.add('hidden');
        }
      }, 5000);
    });
  }

  /* --------------------------------------------------------------------------
   * 8. INTERAKTIVITAS ANIMASI MASKOT FICO (Hero Mascot Animation)
   * Efek Turbo Hop & Perayaan Ceria saat Interaksi Pengguna
   * -------------------------------------------------------------------------- */
  const ficoSpringRig = document.getElementById('ficoSpringRig');
  const ficoBubbleText = document.querySelector('.fico-bubble-text');

  if (ficoSpringRig) {
    let turboTimer = null;
    let originalTitle = 'Halo Teman-teman! Aku Fico!';
    let originalSub = 'Maskot Resmi Coding First';

    if (ficoBubbleText) {
      const strongEl = ficoBubbleText.querySelector('strong');
      const smallEl = ficoBubbleText.querySelector('small');
      if (strongEl) originalTitle = strongEl.textContent;
      if (smallEl) originalSub = smallEl.textContent;
    }

    function triggerFicoCelebration() {
      ficoSpringRig.classList.add('turbo-active');

      if (ficoBubbleText) {
        const strongEl = ficoBubbleText.querySelector('strong');
        const smallEl = ficoBubbleText.querySelector('small');
        if (strongEl) strongEl.textContent = '🎉 Yaaay! Ayo Belajar Coding Bareng Fico! 🚀';
        if (smallEl) smallEl.textContent = 'Masa Depan Hebat Dimulai Hari Ini!';
      }

      clearTimeout(turboTimer);
      turboTimer = setTimeout(function () {
        ficoSpringRig.classList.remove('turbo-active');
        if (ficoBubbleText) {
          const strongEl = ficoBubbleText.querySelector('strong');
          const smallEl = ficoBubbleText.querySelector('small');
          if (strongEl) strongEl.textContent = originalTitle;
          if (smallEl) smallEl.textContent = originalSub;
        }
      }, 3200);
    }

    ficoSpringRig.addEventListener('click', triggerFicoCelebration);
    ficoSpringRig.addEventListener('mouseenter', function () {
      if (!ficoSpringRig.classList.contains('turbo-active')) {
        ficoSpringRig.style.filter = 'drop-shadow(0 18px 30px rgba(0, 86, 255, 0.28))';
      }
    });
    ficoSpringRig.addEventListener('mouseleave', function () {
      ficoSpringRig.style.filter = '';
    });
  }

  /* --------------------------------------------------------------------------
   * 9. LIGHTBOX MODAL DOKUMENTASI KEGIATAN KELAS & BOOTCAMP (Event Delegation)
   * -------------------------------------------------------------------------- */
  const lightboxModal = document.getElementById('docLightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');

  if (lightboxModal && lightboxImg) {
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.doc-zoom-btn, .doc-clickable-preview');
      if (!btn) return;
      e.preventDefault();
      let fullSrc = btn.getAttribute('data-full-img') || btn.querySelector('img')?.getAttribute('src');
      if (fullSrc && fullSrc.startsWith('assets/')) {
        fullSrc = '/' + fullSrc;
      }
      const title = btn.getAttribute('data-title') || 'Dokumentasi Resmi Coding First Purwokerto';
      const desc = btn.getAttribute('data-desc') || 'Aktivitas belajar nyata siswa kelas coding, robotik, dan bootcamp intensif.';

      if (fullSrc) {
        lightboxImg.src = fullSrc;
        if (lightboxTitle) lightboxTitle.textContent = title;
        if (lightboxDesc) lightboxDesc.textContent = desc;
        lightboxModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
      }
    });

    function closeLightbox() {
      lightboxModal.classList.add('hidden');
      document.body.style.overflow = '';
      if (lightboxImg) lightboxImg.src = '';
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', function (e) {
      if (e.target === lightboxModal || e.target.classList.contains('lightbox-backdrop')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightboxModal.classList.contains('hidden')) {
        closeLightbox();
      }
    });
  }

  // Global hook for dynamic CMS updates
  window.refreshPublicInteractions = function () {
    syncActiveNavState(window.getCurrentPageRoute());
    const activeFilterBtn = document.querySelector('.prog-filter-btn.active');
    if (activeFilterBtn) {
      applyProgramFilter(activeFilterBtn.getAttribute('data-category') || 'all');
    }
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCodingFirstPublicSite);
} else {
  initCodingFirstPublicSite();
}
