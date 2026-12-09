// ==============================================================================
// OAMS CMS - Frontend Content Loader for om_oss.html
// Henter dynamisk innhold fra Supabase og oppdaterer DOM-en.
// Beholder statisk HTML som fallback ved nettfeil eller manglende konfigurasjon.
// ==============================================================================

import { getSupabase } from '../supabase-client.js';
import { renderFormattedText } from '../text-format.js';

// SVG-ikoner for dokumenter
const ICONS = {
  doc: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  `,
  book: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
  `,
  folder: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
    </svg>
  `,
  scale: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  `,
  file: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
      <polyline points="13 2 13 9 20 9"></polyline>
    </svg>
  `
};

const DEFAULT_ROLES = [
  { title: 'Leder', member_name: null, email: 'post@oams.no', sort_order: 1, visible: true },
  { title: 'Nestleder', member_name: null, email: 'post@oams.no', sort_order: 2, visible: true },
  { title: 'Økonomiansvarlig', member_name: null, email: 'okonomi@oams.no', sort_order: 3, visible: true },
  { title: 'PR- og webansvarlig', member_name: null, email: 'admin@oams.no', sort_order: 4, visible: true }
];

const DEFAULT_SOME = {
  title: 'Interessert? Følg oss!',
  text: 'Datoer, påmeldingslenker og fortløpende oppdateringer om alle kommende kurs og arrangementer legges ut på våre sosiale medier.\nFølg oss for å sikre deg plass!',
  facebook_label: 'Facebook',
  facebook_url: 'https://www.facebook.com/OsloAMS',
  instagram_label: 'Instagram',
  instagram_url: '#'
};

function sanitizeHref(rawHref) {
  if (!rawHref) return '#';
  const trimmed = String(rawHref).trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    /^[a-zA-Z0-9_./-]+(\?.*)?(#.*)?$/.test(trimmed)
  ) {
    return trimmed;
  }
  return '#';
}

function applyLinkHref(selector, rawUrl) {
  const linkEl = document.querySelector(selector);
  if (!linkEl) return;
  const safeUrl = sanitizeHref(rawUrl);
  linkEl.setAttribute('href', safeUrl);
  if (safeUrl.startsWith('http://') || safeUrl.startsWith('https://')) {
    linkEl.setAttribute('target', '_blank');
    linkEl.setAttribute('rel', 'noopener noreferrer');
  } else {
    linkEl.removeAttribute('target');
    linkEl.removeAttribute('rel');
  }
}

function setMultilineText(el, text) {
  renderFormattedText(el, text, { multiline: true });
}

function renderParagraphsWithBreaks(container, bodyOrParagraphs) {
  if (!container) return;
  container.innerHTML = '';

  let blocks = [];
  if (typeof bodyOrParagraphs === 'string' && bodyOrParagraphs.trim()) {
    blocks = bodyOrParagraphs.replace(/\r\n/g, '\n').split(/\n\s*\n/);
  } else if (Array.isArray(bodyOrParagraphs)) {
    blocks = bodyOrParagraphs.flatMap(item =>
      String(item || '').replace(/\r\n/g, '\n').split(/\n\s*\n/)
    );
  }

  blocks
    .map(b => b.trim())
    .filter(Boolean)
    .forEach(block => {
      const p = document.createElement('p');
      setMultilineText(p, block);
      container.appendChild(p);
    });
}

async function initOmOss() {
  try {
    const supabase = await getSupabase();
    if (!supabase) return; // Fallback forblir urørt

    // Hent all data for siden parallelt (inkl. delt SoMe-boks fra student/kurs)
    const [sectionsRes, rolesRes, docsRes] = await Promise.all([
      supabase.from('site_sections').select('key, content').in('page', ['om_oss', 'student', 'kurs']),
      supabase.from('board_roles').select('*').eq('visible', true).order('sort_order', { ascending: true }),
      supabase.from('documents').select('*').eq('visible', true).order('sort_order', { ascending: true })
    ]);

    // 1. Oppdater seksjonstekster hvis data finnes
    if (sectionsRes.data && sectionsRes.data.length > 0) {
      const sectionsMap = new Map(sectionsRes.data.map(s => [s.key, s.content]));

      // Hero
      const hero = sectionsMap.get('om_oss.hero');
      if (hero) {
        const sub = document.querySelector('[data-cms="hero-subheading"]');
        const title = document.querySelector('[data-cms="hero-title"]');
        if (sub && hero.subheading) renderFormattedText(sub, hero.subheading, { multiline: false });
        if (title && hero.title) renderFormattedText(title, hero.title, { multiline: false });
      }

      // Hvem er vi
      const hvem = sectionsMap.get('om_oss.hvem_er_vi');
      if (hvem) {
        const title = document.querySelector('[data-cms="about-title"]');
        const lead = document.querySelector('[data-cms="about-lead"]');
        const bodyContainer = document.querySelector('[data-cms="about-paragraphs"]');

        if (title && hvem.title) renderFormattedText(title, hvem.title, { multiline: false });
        if (lead && hvem.lead) renderFormattedText(lead, hvem.lead);
        if (bodyContainer) {
          const source = typeof hvem.body === 'string' && hvem.body.trim()
            ? hvem.body
            : hvem.paragraphs;
          renderParagraphsWithBreaks(bodyContainer, source);
        }
      }

      // SoMe-boks (delt med medisinstudent.html)
      const some = sectionsMap.get('student.some') || sectionsMap.get('kurs.some') || DEFAULT_SOME;
      if (some) {
        const sTitle = document.querySelector('[data-cms="some-title"]');
        const sText = document.querySelector('[data-cms="some-text"]');
        const fbLabel = document.querySelector('[data-cms="some-facebook-label"]');
        const igLabel = document.querySelector('[data-cms="some-instagram-label"]');

        if (sTitle && some.title) renderFormattedText(sTitle, some.title, { multiline: false });
        if (sText && some.text) setMultilineText(sText, some.text);
        if (fbLabel && some.facebook_label) renderFormattedText(fbLabel, some.facebook_label, { multiline: false });
        if (igLabel && some.instagram_label) renderFormattedText(igLabel, some.instagram_label, { multiline: false });

        applyLinkHref('[data-cms-href="some-facebook-url"]', some.facebook_url || DEFAULT_SOME.facebook_url);
        applyLinkHref('[data-cms-href="some-instagram-url"]', some.instagram_url || DEFAULT_SOME.instagram_url);
      }
    }

    // 2. Rendrer Styreverv (med DEFAULT_ROLES som fallback)
    const activeRoles = (rolesRes.data && rolesRes.data.length > 0) ? rolesRes.data : DEFAULT_ROLES;
    const rolesContainer = document.querySelector('[data-cms-list="board-roles"]');
    if (rolesContainer) {
      rolesContainer.innerHTML = '';
      activeRoles.forEach(role => {
          const card = document.createElement('div');
          card.className = 'role-card';

          const isPlaceholder = !role.member_name || role.member_name.trim() === '';
          const memberDisplay = isPlaceholder ? 'Styremedlem oppdateres' : role.member_name.trim();

          const avatarHtml = role.image_url && role.image_url.trim() !== ''
            ? `<div class="role-avatar-wrap"><img src="${escapeHtml(role.image_url)}" alt="${escapeHtml(role.title)}" class="role-avatar-img"></div>`
            : `<div class="role-avatar-wrap role-avatar-empty">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="role-avatar-icon">
                   <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                   <circle cx="12" cy="7" r="4"></circle>
                 </svg>
               </div>`;

          card.innerHTML = `
            <div>
              ${avatarHtml}
              <h3 class="role-title"></h3>
              <p class="role-member-notice ${isPlaceholder ? 'placeholder' : ''}"></p>
            </div>
            <a href="mailto:${encodeURIComponent(role.email)}" class="role-contact-link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>
              <span></span>
            </a>
          `;

          // Bruk XSS-sikker formatering (støtter **fet tekst**)
          renderFormattedText(card.querySelector('.role-title'), role.title, { multiline: false });
          renderFormattedText(card.querySelector('.role-member-notice'), memberDisplay, { multiline: false });
          card.querySelector('.role-contact-link span').textContent = role.email;

        rolesContainer.appendChild(card);
      });
    }

    // 3. Rendrer Dokumenter
    if (docsRes.data && docsRes.data.length > 0) {
      const docsContainer = document.querySelector('[data-cms-list="documents"]');
      if (docsContainer) {
        docsContainer.innerHTML = '';
        docsRes.data.forEach(doc => {
          const card = document.createElement('div');
          card.className = 'doc-card';

          const iconSvg = ICONS[doc.icon] || ICONS.file;
          const safeUrl = doc.url.startsWith('https://') || doc.url.startsWith('http://')
            ? doc.url
            : '#';

          card.innerHTML = `
            <div class="doc-icon-wrap">${iconSvg}</div>
            <h3 class="doc-card-title"></h3>
            <p class="doc-card-desc"></p>
            <div class="btn-wrap">
              <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-red">
                <span class="btn-doc-text"></span>
                <svg class="btn-arrow btn-doc-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </a>
            </div>
          `;

          renderFormattedText(card.querySelector('.doc-card-title'), doc.title, { multiline: false });
          renderFormattedText(card.querySelector('.doc-card-desc'), doc.description || '');
          renderFormattedText(card.querySelector('.btn-doc-text'), doc.button_label, { multiline: false });

          docsContainer.appendChild(card);
        });
      }
    }

  } catch (err) {
    console.warn('OAMS CMS: Feil under lasting av dynamisk innhold. Beholder statisk fallback.', err);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Kjør umiddelbart dersom DOM allerede er parset
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initOmOss);
} else {
  initOmOss();
}
