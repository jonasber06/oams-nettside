// ==============================================================================
// OAMS CMS - Delte hjelpefunksjoner og seksjonsrendrere for offentlige sider
// Samler felles logikk som brukes på tvers av js/pages/*.js.
// ==============================================================================

import { renderFormattedText } from './text-format.js';

export const CONTACT_ICONS = {
  location: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  `,
  mail: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"></rect>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
    </svg>
  `,
  phone: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
  `,
  syringe: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m18 2 4 4"></path>
      <path d="m17 7 3-3"></path>
      <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"></path>
      <path d="m9 11 4 4"></path>
      <path d="m5 19-3 3"></path>
      <path d="m14 4 6 6"></path>
    </svg>
  `,
  calendar: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  `,
  info: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="16" x2="12" y2="12"></line>
      <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
  `
};

export const SOCIAL_ICONS = {
  facebook: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  `,
  instagram: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>
  `,
  linkedin: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  `,
  globe: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="2" y1="12" x2="22" y2="12"></line>
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
  `
};

export const DEFAULT_CONTACT_INFO = {
  title: 'Kontaktinfo',
  subtitle: 'Har du spørsmål om kurs, booking eller medlemskap? Ta gjerne kontakt med oss på e-post eller via våre sosiale medier.',
  items: [
    {
      title: 'Adresse',
      text: 'Domus Medica, Sognsvannsveien 9,\n0372 Oslo',
      link: '',
      icon: 'location',
      visible: true
    },
    {
      title: 'Email oss',
      text: 'post@oams.no',
      link: 'mailto:post@oams.no',
      icon: 'mail',
      visible: true
    }
  ]
};

export const DEFAULT_SOCIALS = {
  items: [
    {
      platform: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/OsloAMS/',
      visible: true
    },
    {
      platform: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/osloams/',
      visible: true
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/company/oslo-akuttmedisinske-studentforening/',
      visible: true
    }
  ]
};

export const DEFAULT_SOME = {
  title: 'Interessert? Følg oss!',
  text: 'Datoer, påmeldingslenker og fortløpende oppdateringer om alle kommende kurs og arrangementer legges ut på våre sosiale medier.\nFølg oss for å sikre deg plass!',
  facebook_label: 'Facebook',
  facebook_url: 'https://www.facebook.com/OsloAMS',
  instagram_label: 'Instagram',
  instagram_url: '#'
};

export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function sanitizeHref(rawHref, { allowRelative = true, fallback = '#' } = {}) {
  if (!rawHref) return fallback;
  const trimmed = String(rawHref).trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }
  if (
    allowRelative &&
    (trimmed.startsWith('#') || /^[a-zA-Z0-9_./-]+(\?.*)?(#.*)?$/.test(trimmed))
  ) {
    return trimmed;
  }
  return fallback;
}

export function applyLinkHref(selector, rawUrl, options = {}) {
  const linkEl = document.querySelector(selector);
  if (!linkEl) return;
  const safeUrl = sanitizeHref(rawUrl, options);
  if (!safeUrl) return;
  linkEl.setAttribute('href', safeUrl);
  if (safeUrl.startsWith('http://') || safeUrl.startsWith('https://')) {
    linkEl.setAttribute('target', '_blank');
    linkEl.setAttribute('rel', 'noopener noreferrer');
  } else {
    linkEl.removeAttribute('target');
    linkEl.removeAttribute('rel');
  }
}

/**
 * Rendrer delt Kontaktinfo- og Sosiale medier-boks (brukes på både forside og kontakt_oss).
 */
export function renderContactSection(sectionsMap) {
  const info = sectionsMap.get('kontakt_oss.kontaktinfo') || DEFAULT_CONTACT_INFO;
  if (info) {
    const titleEl = document.querySelector('[data-cms="contact-title"]');
    const subEl = document.querySelector('[data-cms="contact-subtitle"]');

    if (titleEl && info.title) renderFormattedText(titleEl, info.title, { multiline: false });
    if (subEl && typeof info.subtitle === 'string') {
      renderFormattedText(subEl, info.subtitle);
      subEl.style.display = info.subtitle.trim() ? '' : 'none';
    }

    if (Array.isArray(info.items)) {
      const itemsContainer = document.querySelector('[data-cms-list="contact-items"]');
      const visibleItems = info.items.filter(item => item.visible !== false);

      if (itemsContainer && visibleItems.length > 0) {
        itemsContainer.innerHTML = '';
        visibleItems.forEach(item => {
          const box = document.createElement('div');
          box.className = 'contact-item-box';

          const iconSvg = CONTACT_ICONS[item.icon] || CONTACT_ICONS.info;
          const safeHref = sanitizeHref(item.link, { allowRelative: false, fallback: '' });

          box.innerHTML = `
            <div class="contact-item-icon">${iconSvg}</div>
            <div class="contact-item-content">
              <h3 class="contact-item-title"></h3>
              <p class="contact-item-desc"></p>
            </div>
          `;

          renderFormattedText(box.querySelector('.contact-item-title'), item.title || '', { multiline: false });
          const descEl = box.querySelector('.contact-item-desc');

          if (safeHref) {
            const a = document.createElement('a');
            a.href = safeHref;
            a.className = 'contact-item-link';
            if (safeHref.startsWith('http')) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            renderFormattedText(a, item.text || safeHref.replace(/^mailto:/, ''));
            descEl.appendChild(a);
          } else {
            renderFormattedText(descEl, item.text || '');
          }

          itemsContainer.appendChild(box);
        });
      }
    }
  }

  const socials = sectionsMap.get('kontakt_oss.socials') || DEFAULT_SOCIALS;
  if (socials && Array.isArray(socials.items)) {
    const socialsContainer = document.querySelector('[data-cms-list="social-links"]');
    const visibleSocials = socials.items.filter(
      s => s.visible !== false && sanitizeHref(s.url, { allowRelative: false, fallback: '' })
    );

    if (socialsContainer) {
      const wrapper = socialsContainer.closest('.contact-socials-section');
      if (visibleSocials.length === 0) {
        if (wrapper) wrapper.style.display = 'none';
      } else {
        if (wrapper) wrapper.style.display = '';
        socialsContainer.innerHTML = '';

        visibleSocials.forEach(social => {
          const a = document.createElement('a');
          const safeUrl = sanitizeHref(social.url, { allowRelative: false, fallback: '' });
          a.href = safeUrl;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.className = 'contact-social-btn';
          a.setAttribute('aria-label', social.label || social.platform || 'Sosiale medier');

          const iconSvg = SOCIAL_ICONS[social.platform] || SOCIAL_ICONS.globe;
          a.innerHTML = `${iconSvg}<span class="social-btn-label"></span>`;
          a.querySelector('.social-btn-label').textContent = social.label || social.platform || 'Lenke';

          socialsContainer.appendChild(a);
        });
      }
    }
  }
}

/**
 * Rendrer delt SoMe-boks (brukes på både medisinstudent.html og om_oss.html).
 */
export function renderSomeSection(sectionsMap) {
  const some = sectionsMap.get('student.some') || sectionsMap.get('kurs.some') || DEFAULT_SOME;
  if (!some) return;

  const sTitle = document.querySelector('[data-cms="some-title"]');
  const sText = document.querySelector('[data-cms="some-text"]');
  const fbLabel = document.querySelector('[data-cms="some-facebook-label"]');
  const igLabel = document.querySelector('[data-cms="some-instagram-label"]');

  if (sTitle && some.title) renderFormattedText(sTitle, some.title, { multiline: false });
  if (sText && some.text) renderFormattedText(sText, some.text);
  if (fbLabel && some.facebook_label) renderFormattedText(fbLabel, some.facebook_label, { multiline: false });
  if (igLabel && some.instagram_label) renderFormattedText(igLabel, some.instagram_label, { multiline: false });

  applyLinkHref('[data-cms-href="some-facebook-url"]', some.facebook_url || DEFAULT_SOME.facebook_url);
  applyLinkHref('[data-cms-href="some-instagram-url"]', some.instagram_url || DEFAULT_SOME.instagram_url);
}
