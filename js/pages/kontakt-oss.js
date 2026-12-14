// ==============================================================================
// OAMS CMS - Frontend Content Loader for kontakt_oss.html
// Henter dynamisk innhold fra Supabase og oppdaterer DOM-en.
// Beholder statisk HTML som fallback ved nettfeil eller manglende konfigurasjon.
// ==============================================================================

import { getSupabase } from '../supabase-client.js';
import { renderFormattedText } from '../text-format.js';
import { renderContactSection } from '../cms-helpers.js';

const DEFAULT_HERO = {
  subheading: 'Oslo Akuttmedisinske Studentforening',
  title: 'Kontakt oss'
};

async function initKontaktOss() {
  try {
    const supabase = await getSupabase();
    let sectionsMap = new Map();

    if (supabase) {
      const { data: sections, error } = await supabase
        .from('site_sections')
        .select('key, content')
        .eq('page', 'kontakt_oss');

      if (!error && sections) {
        sectionsMap = new Map(sections.map(s => [s.key, s.content]));
      }
    }

    // 1. Hero
    const hero = sectionsMap.get('kontakt_oss.hero') || DEFAULT_HERO;
    if (hero) {
      const sub = document.querySelector('[data-cms="hero-subheading"]');
      const title = document.querySelector('[data-cms="hero-title"]');
      if (sub && hero.subheading) renderFormattedText(sub, hero.subheading, { multiline: false });
      if (title && hero.title) renderFormattedText(title, hero.title, { multiline: false });
    }

    // 2. Kontaktinfo & Sosiale medier (delt med forsiden)
    renderContactSection(sectionsMap);

  } catch (err) {
    console.warn('OAMS CMS: Feil under lasting av kontakt-side. Beholder statisk fallback.', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initKontaktOss);
} else {
  initKontaktOss();
}
