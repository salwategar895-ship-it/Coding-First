/**
 * ============================================================================
 * CODING FIRST PURWOKERTO - PUBLIC WEBSITE SUPABASE CMS HYDRATION
 * ============================================================================
 * Fetches published content from Supabase and injects it into the EXISTING
 * HTML structure without changing any visual design, CSS, colors, or layout.
 * Falls back gracefully to hardcoded HTML when offline or unconfigured.
 * ============================================================================
 */
import { getSupabaseClient, escapeHtml, sanitizeUrl } from './supabase-client.js';

function setText(el, text) {
  if (el && text !== undefined && text !== null) {
    el.textContent = text;
  }
}

const HASH_TO_ROUTE = {
  '#beranda': '/',
  '#profil': '/profil',
  '#visi-misi': '/visi-nilai',
  '#program': '/program',
  '#pendekatan': '/pendekatan',
  '#layanan': '/layanan',
  '#keunggulan': '/keunggulan',
  '#dokumentasi': '/dokumentasi',
  '#kemitraan': '/kemitraan',
  '#trial': '/trial',
  '#kontak': '/kontak'
};

function normalizeRouteHref(rawHref, fallback) {
  const safe = sanitizeUrl(rawHref, fallback || '/');
  if (!safe) return fallback || '/';
  const lower = safe.trim().toLowerCase();
  if (HASH_TO_ROUTE[lower]) return HASH_TO_ROUTE[lower];
  if (lower.startsWith('/#') && HASH_TO_ROUTE[lower.slice(1)]) {
    return HASH_TO_ROUTE[lower.slice(1)];
  }
  return safe;
}

function normalizeAssetSrc(rawSrc, fallback) {
  const safe = sanitizeUrl(rawSrc, fallback || '');
  if (safe && safe.startsWith('assets/')) return '/' + safe;
  return safe;
}

function cleanSectionTag(text) {
  if (!text) return text;
  return String(text)
    .replace(/^\s*\d{1,2}\s*[•\-–—|]\s*/g, '')
    .replace(/^\s*[•]\s*/g, '')
    .trim();
}

function cleanDecorativeBullet(text) {
  if (!text) return text;
  return String(text).replace(/\s*•\s*/g, ' — ').trim();
}

function formatWaNumber(raw) {
  return String(raw || '').replace(/[^0-9]/g, '');
}

function buildWaLink(waNumber, text) {
  const num = formatWaNumber(waNumber) || '6287769678988';
  return `https://wa.me/${num}?text=${encodeURIComponent(text || '')}`;
}

function renderSiteSettings(settings) {
  if (!settings) return;
  if (settings.site_title) {
    window.__CMS_SITE_TITLE__ = settings.site_title;
    const currentPageId = typeof window.getCurrentPageRoute === 'function' ? window.getCurrentPageRoute().pageId : 'beranda';
    if (currentPageId === 'beranda') {
      document.title = settings.site_title;
    }
  }

  const pill = document.querySelector('.announcement-pill');
  const barText = document.querySelector('.announcement-content > span:not(.announcement-pill)');
  const barLink = document.querySelector('.announcement-link');
  const studioBadge = document.querySelector('.logo-studio-badge');

  setText(pill, cleanDecorativeBullet(settings.announcement_pill));
  if (barText && settings.announcement_text) {
    // Allow simple bold tag from seed while escaping unsafe markup
    const safeHtml = escapeHtml(settings.announcement_text)
      .replace(/&lt;strong&gt;/g, '<strong>')
      .replace(/&lt;\/strong&gt;/g, '</strong>');
    barText.innerHTML = safeHtml;
  }
  if (barLink) {
    setText(barLink, settings.announcement_link_label);
    const resolvedLink = normalizeRouteHref(settings.announcement_link_url, '/trial');
    barLink.setAttribute('href', resolvedLink);
    barLink.setAttribute('data-route', resolvedLink);
  }
  if (studioBadge && settings.studio_badge_text) {
    setText(studioBadge, settings.studio_badge_text);
  }
}

function renderNavbar(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const navList = document.querySelector('.nav-links');
  if (!navList) return;

  const currentRoute = typeof window.getCurrentPageRoute === 'function' ? window.getCurrentPageRoute() : null;
  const activePageId = currentRoute ? currentRoute.pageId : 'beranda';

  const buildLinkHtml = (item) => {
    const href = normalizeRouteHref(item.href, '/');
    const resolved = typeof window.resolveCodingFirstRoute === 'function' ? window.resolveCodingFirstRoute(href) : null;
    const isActive = resolved ? resolved.pageId === activePageId : href === (currentRoute ? currentRoute.path : '/');
    const activeClass = isActive ? ' active' : '';
    const ariaCurrent = isActive ? ' aria-current="page"' : '';
    return {
      isActive,
      html: `<li><a href="${escapeHtml(href)}" data-route="${escapeHtml(href)}" class="nav-link${activeClass}"${ariaCurrent}>${escapeHtml(cleanSectionTag(item.label))}</a></li>`
    };
  };

  if (items.length <= 5) {
    navList.innerHTML = items.map((item) => buildLinkHtml(item).html).join('');
    return;
  }

  const ABOUT_PAGES = new Set(['profil', 'visi-misi', 'keunggulan', 'dokumentasi']);
  const SERVICE_PAGES = new Set(['pendekatan', 'layanan', 'kemitraan']);

  const aboutItems = [];
  const serviceItems = [];
  const topSlots = { beranda: null, program: null, kontak: null };
  const extraItems = [];

  items.forEach((item) => {
    const href = normalizeRouteHref(item.href, '/');
    const resolved = typeof window.resolveCodingFirstRoute === 'function' ? window.resolveCodingFirstRoute(href) : null;
    const pageId = resolved ? resolved.pageId : '';

    if (pageId === 'beranda' && !topSlots.beranda) {
      topSlots.beranda = item;
    } else if (pageId === 'program' && !topSlots.program) {
      topSlots.program = item;
    } else if (pageId === 'kontak' && !topSlots.kontak) {
      topSlots.kontak = item;
    } else if (ABOUT_PAGES.has(pageId)) {
      aboutItems.push(item);
    } else if (SERVICE_PAGES.has(pageId)) {
      serviceItems.push(item);
    } else {
      extraItems.push(item);
    }
  });

  const buildDropdownHtml = (label, groupItems) => {
    if (!groupItems.length) return '';
    const built = groupItems.map(buildLinkHtml);
    const hasActive = built.some((b) => b.isActive);
    return `<li class="nav-dropdown${hasActive ? ' has-active' : ''}">
      <button type="button" class="nav-dropdown-toggle" aria-expanded="false" aria-haspopup="true">
        <span>${escapeHtml(label)}</span>
        <svg class="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </button>
      <ul class="nav-dropdown-menu">${built.map((b) => b.html).join('')}</ul>
    </li>`;
  };

  const parts = [];
  if (topSlots.beranda) parts.push(buildLinkHtml(topSlots.beranda).html);
  parts.push(buildDropdownHtml('Tentang Kami', aboutItems));
  if (topSlots.program) parts.push(buildLinkHtml(topSlots.program).html);
  parts.push(buildDropdownHtml('Layanan & Mitra', [...serviceItems, ...extraItems]));
  if (topSlots.kontak) parts.push(buildLinkHtml(topSlots.kontak).html);

  navList.innerHTML = parts.filter(Boolean).join('');
}

function renderHero(hero) {
  if (!hero) return;

  const badgeEl = document.querySelector('#beranda .hero-badge');
  if (badgeEl && hero.badge_text) {
    badgeEl.innerHTML = `<span class="badge-dot"></span> ${escapeHtml(cleanDecorativeBullet(hero.badge_text))}`;
  }

  const mascotPillText = document.querySelector('#beranda .hero-mascot-pill span:last-child');
  if (mascotPillText && hero.mascot_pill_text) {
    const safeHtml = escapeHtml(hero.mascot_pill_text)
      .replace(/&lt;strong&gt;/g, '<strong>')
      .replace(/&lt;\/strong&gt;/g, '</strong>');
    mascotPillText.innerHTML = safeHtml;
  }

  const titleEl = document.querySelector('#beranda .hero-title');
  if (titleEl) {
    titleEl.innerHTML = `${escapeHtml(hero.heading_prefix)}<span class="text-highlight">${escapeHtml(hero.heading_highlight)}</span>${escapeHtml(hero.heading_suffix)}`;
  }

  const taglineImg = document.querySelector('#beranda .hero-tagline-img');
  if (taglineImg && hero.tagline_image_url) {
    taglineImg.setAttribute('src', normalizeAssetSrc(hero.tagline_image_url, taglineImg.getAttribute('src')));
  }

  const taglineCap = document.querySelector('#beranda .hero-tagline-caption');
  if (taglineCap && hero.tagline_caption) {
    taglineCap.innerHTML = `<span class="pulse-dot-tagline"></span> ${escapeHtml(cleanDecorativeBullet(hero.tagline_caption))}`;
  }

  setText(document.querySelector('#beranda .hero-subtitle'), hero.description);

  const actions = document.querySelectorAll('#beranda .hero-actions a');
  if (actions[0]) {
    setText(actions[0], hero.primary_cta_label);
    const pUrl = normalizeRouteHref(hero.primary_cta_url, '/trial');
    actions[0].setAttribute('href', pUrl);
    actions[0].setAttribute('data-route', pUrl);
  }
  if (actions[1]) {
    setText(actions[1], hero.secondary_cta_label);
    const sUrl = normalizeRouteHref(hero.secondary_cta_url, '/program');
    actions[1].setAttribute('href', sUrl);
    actions[1].setAttribute('data-route', sUrl);
  }

  const heroImg = document.querySelector('#beranda .hero-mascot-img');
  if (heroImg && hero.hero_image_url) {
    heroImg.setAttribute('src', normalizeAssetSrc(hero.hero_image_url, heroImg.getAttribute('src')));
  }

  const bubbleStrong = document.querySelector('#beranda .fico-bubble-text strong');
  const bubbleSmall = document.querySelector('#beranda .fico-bubble-text small');
  setText(bubbleStrong, hero.bubble_title);
  setText(bubbleSmall, hero.bubble_subtitle);

  const overlayTag = document.querySelector('#beranda .overlay-tag');
  if (overlayTag && hero.overlay_tag) {
    overlayTag.innerHTML = `<span class="pulse-circle"></span> ${escapeHtml(cleanDecorativeBullet(hero.overlay_tag))}`;
  }
  setText(document.querySelector('#beranda .overlay-caption'), hero.overlay_caption);
  setText(document.querySelector('#beranda .overlay-author'), hero.overlay_author);

  if (Array.isArray(hero.pillars_json) && hero.pillars_json.length > 0) {
    const pillarsEl = document.querySelector('#beranda .hero-four-pillars');
    if (pillarsEl) {
      pillarsEl.innerHTML = hero.pillars_json
        .map(
          (p) => `
          <div class="pillar-mini-card">
            <span class="p-mini-icon ${escapeHtml(p.bg_class || 'bg-blue-soft')}">${escapeHtml(p.icon || '💻')}</span>
            <div>
              <strong>${escapeHtml(p.title)}</strong>
              <small>${escapeHtml(p.subtitle)}</small>
            </div>
          </div>`
        )
        .join('');
    }
  }
}

function renderAbout(about) {
  if (!about) return;
  const sec = document.getElementById('profil');
  if (!sec) return;

  setText(sec.querySelector('.section-tag'), cleanSectionTag(about.section_tag));
  setText(sec.querySelector('.section-heading'), about.heading);
  setText(sec.querySelector('.section-desc'), about.description);
  setText(sec.querySelector('.profile-format-banner h3'), about.format_title);

  if (Array.isArray(about.format_tags_json) && about.format_tags_json.length > 0) {
    const tagsEl = sec.querySelector('.format-tags');
    if (tagsEl) {
      tagsEl.innerHTML = about.format_tags_json
        .map((tag) => `<span class="f-tag">${escapeHtml(tag)}</span>`)
        .join('');
    }
  }

  if (Array.isArray(about.pillars_json) && about.pillars_json.length > 0) {
    const grid = sec.querySelector('.pillars-detailed-grid');
    if (grid) {
      grid.innerHTML = about.pillars_json
        .map(
          (p) => `
          <div class="pillar-card">
            <div class="p-card-header">
              <div class="p-card-icon ${escapeHtml(p.bg_class || 'bg-blue-soft')}">${escapeHtml(p.icon || '💻')}</div>
              <div>
                <span class="p-num">${escapeHtml(p.num)}</span>
                <h3>${escapeHtml(p.title)}</h3>
              </div>
            </div>
            <p>${escapeHtml(p.description)}</p>
            <ul class="p-features-list">
              ${(p.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>`
        )
        .join('');
    }
  }

  setText(sec.querySelector('.target-title'), about.target_title);
  if (Array.isArray(about.targets_json) && about.targets_json.length > 0) {
    const targetGrid = sec.querySelector('.target-grid');
    if (targetGrid) {
      targetGrid.innerHTML = about.targets_json
        .map(
          (t) => `
          <div class="target-card">
            <div class="t-target-icon">${escapeHtml(t.icon || '🏫')}</div>
            <h4>${escapeHtml(t.title)}</h4>
            <p>${escapeHtml(t.description)}</p>
          </div>`
        )
        .join('');
    }
  }
}

function renderVisionValues(vm, values) {
  const sec = document.getElementById('visi-misi');
  if (!sec) return;

  if (vm) {
    setText(sec.querySelector('.section-tag'), cleanSectionTag(vm.section_tag));
    setText(sec.querySelector('.section-heading'), vm.heading);
    setText(sec.querySelector('.section-desc'), vm.description);

    setText(sec.querySelector('.v-badge'), vm.vision_badge);
    setText(sec.querySelector('.visi-big-card h2'), vm.vision_quote);
    setText(sec.querySelector('.visi-big-card p'), vm.vision_description);

    setText(sec.querySelector('.m-badge'), vm.mission_badge);
    if (Array.isArray(vm.missions_json) && vm.missions_json.length > 0) {
      const list = sec.querySelector('.misi-list-ordered');
      if (list) {
        list.innerHTML = vm.missions_json
          .map(
            (m, i) => `
            <li>
              <span class="m-index">${i + 1}</span>
              <p>${escapeHtml(m)}</p>
            </li>`
          )
          .join('');
      }
    }

    setText(sec.querySelector('.core-values-heading'), vm.values_heading);
  }

  if (Array.isArray(values) && values.length > 0) {
    const grid = sec.querySelector('.core-values-grid');
    if (grid) {
      grid.innerHTML = values
        .map(
          (val) => `
          <div class="core-value-card">
            <div class="cv-icon ${escapeHtml(val.icon_bg_class || 'bg-blue-soft')}">${escapeHtml(val.icon || '⚡')}</div>
            <h4>${escapeHtml(val.title)}</h4>
            <span class="cv-sub">${escapeHtml(val.subtitle)}</span>
            <p>${escapeHtml(val.description)}</p>
          </div>`
        )
        .join('');
    }
  }
}

function renderPrograms(programs, waNumber) {
  if (!Array.isArray(programs) || programs.length === 0) return;

  const grid = document.querySelector('#program .course-pricing-grid');
  if (!grid) return;

  const techCount = programs.filter((p) => p.filter_category === 'tech').length;
  const langCount = programs.filter((p) => p.filter_category === 'lang').length;
  const stemCount = programs.filter((p) => p.filter_category === 'stem').length;

  const filterBtns = document.querySelectorAll('#program .prog-filter-btn');
  filterBtns.forEach((btn) => {
    const cat = btn.getAttribute('data-category');
    if (cat === 'all') btn.textContent = `Semua Program (${programs.length})`;
    if (cat === 'tech') btn.textContent = `Teknologi & Coding (${techCount})`;
    if (cat === 'lang') btn.textContent = `Bahasa & Jurnalistik (${langCount})`;
    if (cat === 'stem') btn.textContent = `Calistung & Math (${stemCount})`;
  });

  grid.innerHTML = programs
    .map((prog) => {
      const featuredClass = prog.is_featured ? ' featured-popular' : '';
      const ribbonHtml =
        prog.is_featured && prog.popular_badge
          ? `<div class="popular-ribbon">${escapeHtml(prog.popular_badge)}</div>`
          : '';
      const taglineHtml = prog.tagline_quote
        ? `<p class="course-tagline-quote">${escapeHtml(prog.tagline_quote)}</p>`
        : '';

      const rawEndorseTitle = (prog.endorsement_title || '').trim();
      const endorseTitle = /^Program Favorit Fico!?/i.test(rawEndorseTitle) ? '' : rawEndorseTitle;
      const rawEndorseChip = (prog.endorsement_chip || '').trim();
      const endorseChip = /^Mascot Approved$/i.test(rawEndorseChip) ? 'Fico Approved' : rawEndorseChip;

      const endorsementHtml = endorseTitle || endorseChip || prog.endorsement_quote
        ? `
          <div class="fico-card-endorsement">
            <div class="fico-endorse-avatar-wrap">
              <img src="${escapeHtml(normalizeAssetSrc(prog.endorsement_image_url, '/assets/images/mascot/fico-laptop-coding.jpg'))}"
                   alt="Fico Endorsement"
                   class="fico-endorse-avatar"
                   width="52"
                   height="52"
                   loading="lazy">
            </div>
            <div class="fico-endorse-text">
              ${endorseTitle || endorseChip ? `<div class="fico-endorse-title">
                ${endorseTitle ? `<strong>${escapeHtml(endorseTitle)}</strong>` : ''}
                ${endorseChip ? `<span class="fico-mini-chip">${escapeHtml(endorseChip)}</span>` : ''}
              </div>` : ''}
              <p>${escapeHtml(prog.endorsement_quote || '')}</p>
            </div>
          </div>`
        : '';

      const docBoxHtml = prog.image_url
        ? `
          <div class="course-real-doc-box">
            <div class="real-doc-header">
              <span class="real-doc-badge">${escapeHtml(prog.doc_badge || '📸 Dokumentasi Kelas Nyata')}</span>
              <span class="real-doc-tagline">${escapeHtml(prog.doc_tagline || '')}</span>
            </div>
            <div class="real-doc-img-wrap doc-clickable-preview"
                 data-full-img="${escapeHtml(normalizeAssetSrc(prog.image_url, ''))}"
                 data-title="${escapeHtml(prog.doc_title || prog.title)}"
                 data-desc="${escapeHtml(prog.doc_caption || '')}"
                 title="Klik untuk memperbesar foto dokumentasi">
              <img src="${escapeHtml(normalizeAssetSrc(prog.image_url, ''))}"
                   alt="${escapeHtml(prog.title)}"
                   class="real-doc-img"
                   loading="lazy"
                   width="420"
                   height="220">
              <div class="real-doc-zoom-hint">🔍 Perbesar Foto</div>
            </div>
            <p class="real-doc-caption">${escapeHtml(prog.doc_caption || '')}</p>
          </div>`
        : '';

      const descSafe = escapeHtml(prog.description)
        .replace(/&lt;strong&gt;/g, '<strong>')
        .replace(/&lt;\/strong&gt;/g, '</strong>');

      const levels = Array.isArray(prog.levels_json) ? prog.levels_json : [];
      const levelsHtml =
        levels.length > 0
          ? `
            <div class="course-levels-box">
              <h4 class="levels-title">${escapeHtml(prog.levels_title || '3 Level Pembelajaran:')}</h4>
              ${levels
                .map(
                  (lvl, idx) => `
                  <div class="level-item">
                    <div class="level-badge ${escapeHtml(lvl.badge_class || `badge-lvl-${(idx % 3) + 1}`)}">${escapeHtml(lvl.badge || `Level ${idx + 1}`)}</div>
                    <div>
                      <strong>${escapeHtml(lvl.title)}</strong>
                      <p>${escapeHtml(lvl.description)}</p>
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
          : '';

      const benefits = Array.isArray(prog.benefits_json) ? prog.benefits_json : [];
      const benefitsHtml =
        benefits.length > 0
          ? `
            <div class="course-benefits-wrap">
              <h4>Manfaat Kelas:</h4>
              <div class="benefit-pills">
                ${benefits.map((b) => `<span class="b-pill">${escapeHtml(b)}</span>`).join('')}
              </div>
            </div>`
          : '';

      const waUrl = buildWaLink(waNumber, prog.wa_message);

      return `
        <article class="course-card${featuredClass}" data-category="${escapeHtml(prog.filter_category || 'tech')}">
          ${ribbonHtml}
          <div class="course-header">
            <div class="course-title-wrap">
              <span class="course-category-tag ${escapeHtml(prog.category_tag_class || 'tag-blue')}">${escapeHtml(prog.category_tag)}</span>
              <h3>${escapeHtml(prog.title)}</h3>
              <p class="course-target-age">${escapeHtml(prog.age_range)}</p>
            </div>
            <div class="course-icon-box ${escapeHtml(prog.icon_bg_class || 'bg-blue-soft')}">${escapeHtml(prog.icon || '💻')}</div>
          </div>

          ${taglineHtml}
          <p class="course-main-desc">${descSafe}</p>
          ${endorsementHtml}
          ${docBoxHtml}

          <div class="course-price-banner">
            <div class="price-amount-group">
              <span class="curr">Rp</span>
              <span class="val">${escapeHtml(prog.price_display || Number(prog.price || 0).toLocaleString('id-ID'))}</span>
              <span class="freq">,-</span>
            </div>
            <div class="price-meta-group">
              <span class="p-sessions">${escapeHtml(prog.session_info || 'Per 4X Pertemuan')}</span>
              <span class="p-duration">${escapeHtml(prog.duration || '⏱ 60 Menit / Sesi')}</span>
            </div>
          </div>

          ${levelsHtml}
          ${benefitsHtml}

          <div class="course-card-actions">
            <a href="${escapeHtml(waUrl)}"
               target="_blank"
               rel="noopener noreferrer"
               class="btn ${escapeHtml(prog.wa_btn_class || 'btn-primary')} full-width">
              ${escapeHtml(prog.wa_cta_label || `Daftar ${prog.title} via WA`)}
            </a>
            <a href="/trial"
               data-route="/trial"
               class="btn btn-outline full-width btn-sm"
               onclick="event.preventDefault(); selectTrialProgram('${escapeHtml(prog.trial_identifier || prog.title)}')">
              ${escapeHtml(prog.trial_cta_label || 'Coba Free Trial Kelas Ini')}
            </a>
          </div>
        </article>`;
    })
    .join('');

  // Keep Free Trial dropdown in sync with CMS programs
  const selectElem = document.getElementById('programInterest');
  if (selectElem) {
    const currentVal = selectElem.value;
    selectElem.innerHTML =
      `<option value="" disabled ${currentVal ? '' : 'selected'}>-- Pilih 1 dari ${programs.length} Kelas Kursus --</option>` +
      programs
        .map(
          (p, i) =>
            `<option value="${escapeHtml(p.title)} (Rp ${escapeHtml(p.price_display)} / 4X)">${i + 1}. ${escapeHtml(p.title)} (Rp ${escapeHtml(p.price_display)} / 4X)</option>`
        )
        .join('') +
      `<option value="Belum Yakin (Ingin Konsultasi Minat Anak)">Belum Yakin (Ingin Konsultasi Minat Anak)</option>`;
    if (currentVal) selectElem.value = currentVal;
  }
}

function renderServices(services) {
  if (!Array.isArray(services) || services.length === 0) return;
  const grid = document.querySelector('#layanan .services-grid');
  if (!grid) return;

  grid.innerHTML = services
    .map(
      (srv) => `
      <div class="service-box">
        <div class="s-category ${escapeHtml(srv.category_class || 'cat-blue')}">${escapeHtml(srv.category_label)}</div>
        <h3>${escapeHtml(srv.title)}</h3>
        <p>${escapeHtml(srv.description)}</p>
      </div>`
    )
    .join('');
}

function renderGallery(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const grid = document.querySelector('#dokumentasi .doc-gallery-grid');
  if (!grid) return;

  grid.innerHTML = items
    .map((item) => {
      const imgSrc = normalizeAssetSrc(item.image_url, '/assets/images/documentation/coding-scratch-practice.png');
      return `
        <article class="doc-gallery-card">
          <div class="doc-card-media doc-clickable-preview"
               data-full-img="${escapeHtml(imgSrc)}"
               data-title="${escapeHtml(item.lightbox_title || item.title)}"
               data-desc="${escapeHtml(item.lightbox_description || item.description)}"
               title="Klik untuk memperbesar foto">
            <img src="${escapeHtml(imgSrc)}"
                 alt="${escapeHtml(item.title)}"
                 class="doc-card-img"
                 loading="lazy"
                 width="400"
                 height="240">
            <span class="doc-card-badge ${escapeHtml(item.badge_class || 'badge-cat-blue')}">${escapeHtml(item.badge_label || item.category)}</span>
            <div class="real-doc-zoom-hint">🔍 Klik untuk Zoom</div>
          </div>
          <div class="doc-card-body">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
            <div class="doc-card-action">
              <button type="button" class="doc-zoom-btn"
                      data-full-img="${escapeHtml(imgSrc)}"
                      data-title="${escapeHtml(item.lightbox_title || item.title)}"
                      data-desc="${escapeHtml(item.lightbox_description || item.description)}">
                🔍 Perbesar Foto Dokumentasi
              </button>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

function renderContact(contact) {
  if (!contact) return;

  const waNum = formatWaNumber(contact.whatsapp_number) || '6287769678988';
  window.__CODING_FIRST_CONTACT__ = {
    whatsapp: waNum,
    email: contact.email || 'codingfirst.id@gmail.com'
  };

  // Update Navbar WhatsApp Button
  const navWaBtn = document.querySelector('.nav-cta-group .btn-wa-outline');
  if (navWaBtn) {
    navWaBtn.setAttribute(
      'href',
      buildWaLink(waNum, 'Halo Admin Coding First Purwokerto, saya ingin konsultasi program kursus dan harga.')
    );
    const navWaText = navWaBtn.querySelector('span');
    if (navWaText && contact.whatsapp_display) {
      navWaText.textContent = contact.whatsapp_display;
    }
  }

  // Update Floating WA Button
  const floatWa = document.querySelector('.floating-wa-btn');
  if (floatWa) {
    floatWa.setAttribute(
      'href',
      buildWaLink(waNum, 'Halo Admin Coding First Purwokerto, saya ingin tanya informasi kelas.')
    );
  }

  // Update Trial Direct WA link
  const trialDirect = document.querySelector('#trial .link-wa-direct');
  if (trialDirect) {
    trialDirect.setAttribute(
      'href',
      buildWaLink(waNum, 'Halo Admin Coding First Purwokerto, saya ingin tanya jadwal Free Trial terdekat.')
    );
    const svg = trialDirect.querySelector('svg');
    if (svg && contact.whatsapp_display) {
      trialDirect.innerHTML = '';
      trialDirect.appendChild(svg);
      trialDirect.appendChild(document.createTextNode(` Chat WA Admin: ${contact.whatsapp_display}`));
    }
  }

  // Update Contact Section (#kontak)
  const sec = document.getElementById('kontak');
  if (sec) {
    setText(sec.querySelector('.section-tag'), cleanSectionTag(contact.section_tag));
    setText(sec.querySelector('.section-heading'), contact.heading);
    setText(sec.querySelector('.contact-lead'), contact.lead_text);

    const items = sec.querySelectorAll('.contact-list .c-item');
    if (items[0]) setText(items[0].querySelector('p'), contact.address);
    if (items[1]) {
      const a = items[1].querySelector('a');
      if (a) {
        a.setAttribute('href', `https://wa.me/${waNum}`);
        setText(a, `${contact.whatsapp_display} (Respon Cepat)`);
      }
    }
    if (items[2]) {
      const a = items[2].querySelector('a');
      if (a) {
        a.setAttribute('href', `mailto:${contact.email}`);
        setText(a, contact.email);
      }
    }
    if (items[3]) {
      const a = items[3].querySelector('a');
      if (a) {
        a.setAttribute('href', sanitizeUrl(contact.instagram_url, 'https://instagram.com/coding.first'));
        setText(a, contact.instagram_handle);
      }
    }
    if (items[4]) {
      const a = items[4].querySelector('a');
      if (a) {
        a.setAttribute('href', sanitizeUrl(contact.tiktok_url, 'https://www.tiktok.com/@codingfirst.id'));
        setText(a, contact.tiktok_handle || '@codingfirst.id');
      }
    }

    setText(sec.querySelector('.direct-wa-card h4'), contact.direct_wa_title);
    setText(sec.querySelector('.direct-wa-card p'), contact.direct_wa_desc);
    const directBtn = sec.querySelector('.direct-wa-card .btn-wa');
    if (directBtn) {
      directBtn.setAttribute(
        'href',
        buildWaLink(waNum, 'Halo Admin Coding First Purwokerto, saya ingin konsultasi langsung.')
      );
      const svg = directBtn.querySelector('svg');
      if (svg && contact.whatsapp_display) {
        directBtn.innerHTML = '';
        directBtn.appendChild(svg);
        directBtn.appendChild(document.createTextNode(` Chat WhatsApp (${contact.whatsapp_display})`));
      }
    }
  }
}

function renderFooter(footer, contact) {
  const footerEl = document.querySelector('footer.footer');
  if (!footerEl) return;

  if (footer) {
    setText(footerEl.querySelector('.footer-sub-brand'), cleanDecorativeBullet(footer.sub_brand));
    setText(footerEl.querySelector('.footer-tagline'), footer.tagline);
    setText(footerEl.querySelector('.f-mascot-title'), footer.mascot_title);
    setText(footerEl.querySelector('.f-mascot-sub'), footer.mascot_subtitle);
    setText(footerEl.querySelector('.footer-bottom p'), footer.copyright_text);

    const cols = footerEl.querySelectorAll('.footer-col');
    if (cols[0] && Array.isArray(footer.program_links_json) && footer.program_links_json.length > 0) {
      const ul = cols[0].querySelector('ul');
      if (ul) {
        ul.innerHTML = footer.program_links_json
          .map((l) => {
            const href = normalizeRouteHref(l.href, '/program');
            return `<li><a href="${escapeHtml(href)}" data-route="${escapeHtml(href)}">${escapeHtml(l.label)}</a></li>`;
          })
          .join('');
      }
    }
    if (cols[1] && Array.isArray(footer.info_links_json) && footer.info_links_json.length > 0) {
      const ul = cols[1].querySelector('ul');
      if (ul) {
        ul.innerHTML = footer.info_links_json
          .map((l) => {
            const href = normalizeRouteHref(l.href, '/profil');
            return `<li><a href="${escapeHtml(href)}" data-route="${escapeHtml(href)}">${escapeHtml(l.label)}</a></li>`;
          })
          .join('');
      }
    }
    if (Array.isArray(footer.legal_links_json) && footer.legal_links_json.length > 0) {
      const legalEl = footerEl.querySelector('.footer-legal');
      if (legalEl) {
        legalEl.innerHTML = footer.legal_links_json
          .map((l) => {
            const href = normalizeRouteHref(l.href, '/');
            return `<a href="${escapeHtml(href)}" data-route="${escapeHtml(href)}">${escapeHtml(l.label)}</a>`;
          })
          .join('<span class="footer-sep" aria-hidden="true">|</span>');
      }
    }
  }

  if (contact) {
    const waNum = formatWaNumber(contact.whatsapp_number) || '6287769678988';
    const tiktokHandle = contact.tiktok_handle || '@codingfirst.id';
    const tiktokUrl = sanitizeUrl(contact.tiktok_url, 'https://www.tiktok.com/@codingfirst.id');

    const igLink = footerEl.querySelector('.social-links a[href*="instagram.com"]');
    if (igLink) {
      igLink.setAttribute('href', sanitizeUrl(contact.instagram_url, 'https://instagram.com/coding.first'));
      setText(igLink, `📷 ${contact.instagram_handle}`);
    }
    const tiktokLink = footerEl.querySelector('.social-links a[href*="tiktok.com"]');
    if (tiktokLink) {
      tiktokLink.setAttribute('href', tiktokUrl);
      setText(tiktokLink, `🎵 ${tiktokHandle}`);
    }
    const waLink = footerEl.querySelector('.social-links a[href*="wa.me"]');
    if (waLink) {
      waLink.setAttribute('href', `https://wa.me/${waNum}`);
      setText(waLink, `💬 ${contact.whatsapp_display}`);
    }
    const mailLink = footerEl.querySelector('.social-links a[href^="mailto:"]');
    if (mailLink) {
      mailLink.setAttribute('href', `mailto:${contact.email}`);
    }

    const contactInfo = footerEl.querySelector('.footer-contact-info');
    if (contactInfo) {
      contactInfo.innerHTML = `
        <strong>Studio Purwokerto:</strong><br>
        ${escapeHtml(contact.address)}<br><br>
        <strong>WhatsApp Hotline:</strong> ${escapeHtml(contact.whatsapp_display)}<br>
        <strong>Email:</strong> ${escapeHtml(contact.email)}<br>
        <strong>Instagram:</strong> ${escapeHtml(contact.instagram_handle)}<br>
        <strong>TikTok:</strong> ${escapeHtml(tiktokHandle)}
      `;
    }
  }
}

function renderPageSections(sections, waNumber) {
  if (!Array.isArray(sections) || sections.length === 0) return;
  const byId = Object.fromEntries(sections.map((s) => [s.id, s]));

  // 1. Theme & Logo
  const theme = byId.theme?.extra_json;
  if (theme) {
    const root = document.documentElement.style;
    if (theme.primary_color) root.setProperty('--primary', theme.primary_color);
    if (theme.accent_orange) root.setProperty('--accent-orange', theme.accent_orange);
    if (theme.accent_yellow) root.setProperty('--accent-yellow', theme.accent_yellow);
    if (theme.navy_deep) root.setProperty('--navy-deep', theme.navy_deep);
    if (theme.logo_url) {
      const logoSrc = normalizeAssetSrc(theme.logo_url, '/assets/images/logo-coding-first.png');
      document.querySelectorAll('.navbar-brand-logo, .footer-logo-img').forEach((img) => {
        img.setAttribute('src', logoSrc);
      });
    }
  }

  // 2. Pendekatan
  const pendekatan = byId.pendekatan;
  if (pendekatan) {
    const sec = document.getElementById('pendekatan');
    if (sec) {
      setText(sec.querySelector('.section-tag'), cleanSectionTag(pendekatan.section_tag));
      setText(sec.querySelector('.section-heading'), pendekatan.heading);
      setText(sec.querySelector('.section-desc'), pendekatan.description);
      const extra = pendekatan.extra_json || {};
      setText(sec.querySelector('.workflow-title'), extra.workflow_title);
      const stepsWrap = sec.querySelector('.workflow-steps-container');
      if (stepsWrap && Array.isArray(extra.steps) && extra.steps.length) {
        const colorMap = { blue: 'bg-blue-soft text-blue', orange: 'bg-orange-soft text-orange', emerald: 'bg-emerald-soft text-green', amber: 'bg-amber-soft text-amber' };
        stepsWrap.innerHTML = extra.steps
          .map((s, idx) => `
            <div class="w-step-card">
              <div class="w-step-number ${colorMap[s.color] || 'bg-blue-soft text-blue'}">${escapeHtml(s.number || `0${idx + 1}`)}</div>
              <h4>${escapeHtml(s.title)}</h4>
              <p class="w-step-sub">${escapeHtml(s.subtitle)}</p>
              <p class="w-step-desc">${escapeHtml(s.description)}</p>
            </div>
            ${idx < extra.steps.length - 1 ? '<div class="w-step-arrow">&rarr;</div>' : ''}`)
          .join('');
      }
    }
  }

  // 3. Keunggulan
  const keunggulan = byId.keunggulan;
  if (keunggulan) {
    const sec = document.getElementById('keunggulan');
    if (sec) {
      setText(sec.querySelector('.section-tag'), cleanSectionTag(keunggulan.section_tag));
      setText(sec.querySelector('.section-heading'), keunggulan.heading);
      setText(sec.querySelector('.section-desc'), keunggulan.description);
      const extra = keunggulan.extra_json || {};
      setText(sec.querySelector('.why-strengths-box .sub-head'), extra.strengths_heading);
      const list = sec.querySelector('.strengths-list');
      if (list && Array.isArray(extra.strengths) && extra.strengths.length) {
        list.innerHTML = extra.strengths
          .map((st, idx) => `
            <div class="strength-item">
              <div class="st-num">${idx + 1}</div>
              <div>
                <strong>${escapeHtml(st.title)}</strong>
                <p>${escapeHtml(st.description)}</p>
              </div>
            </div>`)
          .join('');
      }
    }
  }

  // 4. Kemitraan
  const kemitraan = byId.kemitraan;
  if (kemitraan) {
    const sec = document.getElementById('kemitraan');
    if (sec) {
      setText(sec.querySelector('.section-tag'), cleanSectionTag(kemitraan.section_tag));
      setText(sec.querySelector('.section-heading'), kemitraan.heading);
      setText(sec.querySelector('.section-desc'), kemitraan.description);
      const extra = kemitraan.extra_json || {};
      const catGrid = sec.querySelector('.partner-categories-grid');
      if (catGrid && Array.isArray(extra.categories) && extra.categories.length) {
        catGrid.innerHTML = extra.categories
          .map((c) => `
            <div class="partner-type-card">
              <span class="pt-icon">${escapeHtml(c.icon || '🤝')}</span>
              <h4>${escapeHtml(c.title)}</h4>
              <p>${escapeHtml(c.description)}</p>
            </div>`)
          .join('');
      }
      setText(sec.querySelector('.pw-title'), extra.workflow_title);
      const pwGrid = sec.querySelector('.pw-steps-grid');
      if (pwGrid && Array.isArray(extra.steps) && extra.steps.length) {
        pwGrid.innerHTML = extra.steps
          .map((s) => `
            <div class="pw-step">
              <span class="pw-badge">${escapeHtml(s.badge)}</span>
              <h4>${escapeHtml(s.title)}</h4>
              <p>${escapeHtml(s.description)}</p>
            </div>`)
          .join('');
      }
      const ctaBtn = sec.querySelector('.partnership-cta-wrapper a');
      if (ctaBtn) {
        if (extra.cta_label) ctaBtn.textContent = extra.cta_label;
        const phone = (waNumber || '6287769678988').replace(/\D/g, '');
        if (extra.cta_message) {
          ctaBtn.setAttribute('href', `https://wa.me/${phone}?text=${encodeURIComponent(extra.cta_message)}`);
        }
      }
    }
  }

  // 5. Free Trial
  const trial = byId.trial;
  if (trial) {
    const sec = document.getElementById('trial');
    if (sec) {
      const panel = sec.querySelector('.trial-info-panel');
      if (panel) {
        setText(panel.querySelector('.badge-pill-light'), trial.section_tag);
        setText(panel.querySelector('h2'), trial.heading);
        setText(panel.querySelector(':scope > p'), trial.description);
        const extra = trial.extra_json || {};
        const benWrap = panel.querySelector('.trial-benefits');
        if (benWrap && Array.isArray(extra.benefits) && extra.benefits.length) {
          benWrap.innerHTML = extra.benefits
            .map((b) => `
              <div class="t-benefit">
                <div class="tb-icon ${escapeHtml(b.icon_class || 'icon-blue')}">${escapeHtml(b.icon || '🎯')}</div>
                <div>
                  <strong>${escapeHtml(b.title)}</strong>
                  <p>${escapeHtml(b.description)}</p>
                </div>
              </div>`)
            .join('');
        }
      }
    }
  }
}

async function hydratePublicWebsite() {
  try {
    const supabase = await getSupabaseClient();
    if (!supabase) return; // Gracefully keep static fallback HTML when unconfigured

    const [
      settingsRes,
      navRes,
      heroRes,
      aboutRes,
      vmRes,
      valuesRes,
      programsRes,
      servicesRes,
      galleryRes,
      contactRes,
      footerRes,
      pageSectionsRes
    ] = await Promise.allSettled([
      supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('navigation_items').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('hero_content').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('about_content').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('vision_mission_content').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('core_values').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('programs').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('services').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('gallery').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('contact_information').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('footer_content').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('page_sections').select('*')
    ]);

    const val = (r) => (r.status === 'fulfilled' && !r.value.error ? r.value.data : null);

    const settings = val(settingsRes);
    const navItems = val(navRes);
    const hero = val(heroRes);
    const about = val(aboutRes);
    const vm = val(vmRes);
    const values = val(valuesRes);
    const programs = val(programsRes);
    const services = val(servicesRes);
    const gallery = val(galleryRes);
    const contact = val(contactRes);
    const footer = val(footerRes);
    const pageSections = val(pageSectionsRes);

    renderSiteSettings(settings);
    renderNavbar(navItems);
    renderHero(hero);
    renderAbout(about);
    renderVisionValues(vm, values);
    renderPrograms(programs, contact?.whatsapp_number);
    renderServices(services);
    renderGallery(gallery);
    renderContact(contact);
    renderFooter(footer, contact);
    renderPageSections(pageSections, contact?.whatsapp_number);

    if (typeof window.refreshPublicInteractions === 'function') {
      window.refreshPublicInteractions();
    }
  } catch (err) {
    // Graceful degradation: never break or collapse the public website
    console.warn('[CodingFirst CMS] Menggunakan konten fallback statis:', err?.message || err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', hydratePublicWebsite);
} else {
  hydratePublicWebsite();
}
