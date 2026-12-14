// ==============================================================================
// OAMS CMS - Frontend Content Loader for index.html (Forsiden)
// Henter dynamisk innhold fra Supabase (forside.* og kontakt_oss.*) og oppdaterer DOM-en.
// Beholder statisk HTML som fallback ved nettfeil eller manglende konfigurasjon.
// ==============================================================================

import { getSupabase } from '../supabase-client.js';
import { renderFormattedText } from '../text-format.js';
import { applyLinkHref, renderContactSection } from '../cms-helpers.js';

const DEFAULT_INTRO = {
  title: 'Førstehjelpskurs av medisinstudenter',
  text: 'Vi er en faglig studentforening ved medisinstudiet på Universitetet i Oslo. Vi arrangerer praktiske akuttmedisinske kurs for medisinstudenter, men holder også førstehjelpskurs for bedrifter, skoler og andre eksterne!',
  button_label: 'Book oss her',
  button_url: 'bookoss.html'
};

const DEFAULT_SLIDESHOW = {
  title: 'Glimt fra våre kurs',
  subtitle: 'Praktisk trening, simulering og livreddende førstehjelp i aksjon.',
  items: []
};

async function initForside() {
  try {
    const supabase = await getSupabase();
    let sectionsMap = new Map();

    if (supabase) {
      const { data: sections, error } = await supabase
        .from('site_sections')
        .select('key, content')
        .in('page', ['forside', 'kontakt_oss']);

      if (!error && sections) {
        sectionsMap = new Map(sections.map(s => [s.key, s.content]));
      }
    }

    // 1. Intro / Book-oss seksjon ("Førstehjelpskurs av medisinstudenter")
    const intro = sectionsMap.get('forside.intro') || DEFAULT_INTRO;
    if (intro) {
      const introTitleEl = document.querySelector('[data-cms="intro-title"]');
      const introTextEl = document.querySelector('[data-cms="intro-text"]');
      const introBtnLabelEl = document.querySelector('[data-cms="intro-btn-label"]');

      if (introTitleEl && intro.title) renderFormattedText(introTitleEl, intro.title, { multiline: false });
      if (introTextEl && typeof intro.text === 'string' && intro.text.trim()) {
        renderFormattedText(introTextEl, intro.text);
      }
      if (introBtnLabelEl && intro.button_label) renderFormattedText(introBtnLabelEl, intro.button_label, { multiline: false });
      applyLinkHref('[data-cms-href="intro-btn-url"]', intro.button_url || DEFAULT_INTRO.button_url);
    }

    // 2. Bilde-slideshow seksjon
    const slideshow = sectionsMap.get('forside.slideshow') || DEFAULT_SLIDESHOW;
    if (slideshow) {
      const slideTitleEl = document.querySelector('[data-cms="slideshow-title"]');
      const slideSubEl = document.querySelector('[data-cms="slideshow-subtitle"]');

      if (slideTitleEl && slideshow.title) renderFormattedText(slideTitleEl, slideshow.title, { multiline: false });
      if (slideSubEl && typeof slideshow.subtitle === 'string') {
        renderFormattedText(slideSubEl, slideshow.subtitle);
        slideSubEl.style.display = slideshow.subtitle.trim() ? '' : 'none';
      }

      const visibleSlides = Array.isArray(slideshow.items)
        ? slideshow.items
            .filter(item => item && item.visible !== false)
            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        : [];

      if (typeof window.setFrontpageSlideshowImages === 'function') {
        if (visibleSlides.length > 0) {
          window.setFrontpageSlideshowImages(visibleSlides);
        } else {
          window.setFrontpageSlideshowImages([{ url: '', caption: 'Bilder styres fra admin-panelet' }]);
        }
      }
    }

    // 3. Kontaktinfo & Sosiale medier (synkronisert med kontakt_oss.html)
    renderContactSection(sectionsMap);

  } catch (err) {
    console.warn('OAMS CMS: Feil under lasting av forside. Beholder statisk fallback.', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initForside);
} else {
  initForside();
}
