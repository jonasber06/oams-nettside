// ==============================================================================
// OAMS Admin - Editor for "Kontakt oss" (kontakt_oss.html)
// ==============================================================================

import { requireAdmin } from '../auth-guard.js';
import { showToast, setButtonSaving, createAutoSaver, escapeHtml } from '../ui.js';
import { createContactItemsEditor, DEFAULT_CONTACT_INFO } from '../contact-items-editor.js';
import { createSectionSync } from '../section-sync.js';

let supabaseClient = null;
let autoSaver = null;
let currentSocials = [];

const sectionSync = createSectionSync();

const contactItemsEditor = createContactItemsEditor({
  containerId: 'contactItemsList',
  getAutoSaver: () => autoSaver
});

const DEFAULT_HERO = {
  subheading: 'Oslo Akuttmedisinske Studentforening',
  title: 'Kontakt oss'
};

const DEFAULT_SOCIALS = {
  items: [
    {
      id: 'default-fb',
      platform: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/OsloAMS/',
      visible: true
    },
    {
      id: 'default-ig',
      platform: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/osloams/',
      visible: true
    },
    {
      id: 'default-li',
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/company/oslo-akuttmedisinske-studentforening/',
      visible: true
    }
  ]
};

async function initEditor() {
  const auth = await requireAdmin();
  if (!auth) return;

  supabaseClient = auth.supabase;

  await loadContent();

  const form = document.getElementById('kontaktOssForm');
  const saveTopBtn = document.getElementById('saveTopBtn');
  const saveBottomBtn = document.getElementById('saveBottomBtn');

  autoSaver = createAutoSaver({
    form,
    onSave: ({ isAuto, triggerBtn }) => saveAll({ isAuto, triggerBtn })
  });

  document.getElementById('addContactItemBtn').addEventListener('click', () => contactItemsEditor.addRow());
  document.getElementById('addSocialBtn').addEventListener('click', addSocialRow);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    autoSaver.saveNow(saveBottomBtn);
  });
  saveTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    autoSaver.saveNow(saveTopBtn);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initEditor);
} else {
  initEditor();
}

async function loadContent() {
  try {
    const { data, error } = await supabaseClient
      .from('site_sections')
      .select('key, content, updated_at')
      .eq('page', 'kontakt_oss');

    if (error) throw error;

    sectionSync.loadFromRows(data);
    const map = new Map((data || []).map(s => [s.key, s.content]));

    // 1. Hero
    const hero = map.get('kontakt_oss.hero') || DEFAULT_HERO;
    document.getElementById('heroSubheading').value = hero.subheading ?? DEFAULT_HERO.subheading;
    document.getElementById('heroTitle').value = hero.title ?? DEFAULT_HERO.title;

    // 2. Kontaktinfo
    const info = map.get('kontakt_oss.kontaktinfo') || DEFAULT_CONTACT_INFO;
    document.getElementById('contactTitle').value = info.title ?? DEFAULT_CONTACT_INFO.title;
    document.getElementById('contactSubtitle').value = info.subtitle ?? DEFAULT_CONTACT_INFO.subtitle;
    contactItemsEditor.setItems(info.items);

    // 3. Sosiale medier
    const socials = map.get('kontakt_oss.socials') || DEFAULT_SOCIALS;
    const rawSocials = Array.isArray(socials.items) ? socials.items : DEFAULT_SOCIALS.items;
    currentSocials = rawSocials.map(s => ({
      ...s,
      id: s.id || crypto.randomUUID(),
      visible: s.visible !== false
    }));
    renderSocialsList();

    sectionSync.recordSnapshots(buildSectionsPayload());

  } catch (err) {
    console.error('Feil ved lasting av innhold:', err);
    showToast('Kunne ikke hente innhold fra databasen.', 'error');
  }
}

// ==============================================================================
// SOSIALE MEDIER (Facebook, Instagram, LinkedIn osv.)
// ==============================================================================

function syncSocialsFromDom() {
  const rows = document.querySelectorAll('#socialsList > .social-editor-card');
  rows.forEach((row, idx) => {
    if (currentSocials[idx]) {
      currentSocials[idx].platform = row.querySelector('.soc-platform-input')?.value || 'facebook';
      currentSocials[idx].label = row.querySelector('.soc-label-input')?.value.trim() || '';
      currentSocials[idx].url = row.querySelector('.soc-url-input')?.value.trim() || '';
      currentSocials[idx].visible = row.querySelector('.soc-visible-input')?.checked ?? true;
    }
  });
}

function moveSocial(fromIndex, delta) {
  syncSocialsFromDom();
  const toIndex = fromIndex + delta;
  if (toIndex < 0 || toIndex >= currentSocials.length) return;

  const [moved] = currentSocials.splice(fromIndex, 1);
  currentSocials.splice(toIndex, 0, moved);
  renderSocialsList();
  autoSaver?.trigger(250);
}

function renderSocialsList() {
  const container = document.getElementById('socialsList');
  container.innerHTML = '';

  if (currentSocials.length === 0) {
    container.innerHTML = '<div style="color: var(--admin-text-muted); padding: 12px;">Ingen sosiale medier lagt inn ennå. Trykk «+ Legg til kanal» over.</div>';
    return;
  }

  currentSocials.forEach((soc, index) => {
    if (!soc.id) soc.id = crypto.randomUUID();

    const card = document.createElement('div');
    card.className = 'social-editor-card';
    card.style.cssText = 'background: #f8fafc; border: 1px solid var(--admin-border); border-radius: var(--radius-sm); padding: 16px; margin-bottom: 12px;';

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div class="role-reorder-wrap" style="flex-direction: row; gap: 4px;">
            <button type="button" class="btn-reorder btn-move-up" title="Flytt opp" aria-label="Flytt opp" ${index === 0 ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
            </button>
            <button type="button" class="btn-reorder btn-move-down" title="Flytt ned" aria-label="Flytt ned" ${index === currentSocials.length - 1 ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <strong style="font-size: 0.9rem;">Kanal ${index + 1}</strong>
        </div>

        <div style="display: flex; align-items: center; gap: 12px;">
          <label style="display: flex; align-items: center; gap: 6px; font-size: 0.82rem; margin: 0; cursor: pointer;">
            <input type="checkbox" class="soc-visible-input" ${soc.visible !== false ? 'checked' : ''}> Synlig på nettsiden
          </label>
          <button type="button" class="btn-admin btn-admin-danger delete-soc-btn" style="padding: 4px 8px; font-size: 0.75rem;">
            Slett
          </button>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Plattform / Ikon</label>
          <select class="form-control soc-platform-input">
            <option value="facebook" ${soc.platform === 'facebook' ? 'selected' : ''}>Facebook</option>
            <option value="instagram" ${soc.platform === 'instagram' ? 'selected' : ''}>Instagram</option>
            <option value="linkedin" ${soc.platform === 'linkedin' ? 'selected' : ''}>LinkedIn</option>
            <option value="globe" ${soc.platform === 'globe' ? 'selected' : ''}>Annen lenke / Nettside</option>
          </select>
        </div>
        <div class="form-group">
          <label>Knappetekst (f.eks. Facebook)</label>
          <input type="text" class="form-control soc-label-input" value="${escapeHtml(soc.label || '')}" placeholder="Facebook" required>
        </div>
      </div>

      <div class="form-group" style="margin-bottom: 0;">
        <label>URL (full adresse inkl. https://)</label>
        <input type="url" class="form-control soc-url-input" value="${escapeHtml(soc.url || '')}" placeholder="https://www.facebook.com/OsloAMS/" required>
      </div>
    `;

    card.querySelector('.btn-move-up').addEventListener('click', () => moveSocial(index, -1));
    card.querySelector('.btn-move-down').addEventListener('click', () => moveSocial(index, 1));

    card.querySelector('.delete-soc-btn').addEventListener('click', () => {
      syncSocialsFromDom();
      if (confirm(`Er du sikker på at du vil fjerne "${soc.label || 'denne kanalen'}"?`)) {
        currentSocials.splice(index, 1);
        renderSocialsList();
        autoSaver?.trigger(100);
      }
    });

    container.appendChild(card);
  });
}

function addSocialRow() {
  syncSocialsFromDom();
  currentSocials.push({
    id: crypto.randomUUID(),
    platform: 'facebook',
    label: 'Facebook',
    url: 'https://',
    visible: true
  });
  renderSocialsList();
  autoSaver?.trigger(300);

  const lastCard = document.querySelector('#socialsList > .social-editor-card:last-child');
  if (lastCard) {
    lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      lastCard.querySelector('.soc-label-input')?.focus({ preventScroll: true });
    }, 300);
  }
}

// ==============================================================================
// LAGRING TIL SUPABASE
// ==============================================================================

function buildSectionsPayload() {
  syncSocialsFromDom();

  const heroContent = {
    subheading: document.getElementById('heroSubheading').value.trim(),
    title: document.getElementById('heroTitle').value.trim()
  };

  const contactInfoContent = {
    title: document.getElementById('contactTitle').value.trim(),
    subtitle: document.getElementById('contactSubtitle').value.trim(),
    items: contactItemsEditor.getSerializedItems()
  };

  const socialsContent = {
    items: currentSocials.map((soc, idx) => ({
      id: soc.id || crypto.randomUUID(),
      platform: soc.platform || 'facebook',
      label: soc.label,
      url: soc.url,
      visible: soc.visible !== false,
      sort_order: idx + 1
    }))
  };

  return [
    { key: 'kontakt_oss.hero', page: 'kontakt_oss', content: heroContent, label: 'Topp-banner (Hero)' },
    { key: 'kontakt_oss.kontaktinfo', page: 'kontakt_oss', content: contactInfoContent, label: 'Kontaktinfo' },
    { key: 'kontakt_oss.socials', page: 'kontakt_oss', content: socialsContent, label: 'Sosiale medier' }
  ];
}

async function saveAll({ isAuto = false, triggerBtn = null, force = false } = {}) {
  if (triggerBtn) setButtonSaving(triggerBtn, true);

  try {
    await sectionSync.saveSections(supabaseClient, buildSectionsPayload(), {
      force,
      onReload: () => loadContent(),
      onForceSave: () => saveAll({ isAuto: false, triggerBtn: document.getElementById('saveTopBtn'), force: true })
    });

    if (triggerBtn) setButtonSaving(triggerBtn, false, 'Lagret ✓');
    if (!isAuto) {
      showToast('Endringene er lagret og publisert!', 'success');
    }
  } catch (err) {
    console.error('Feil ved lagring av Kontakt oss:', err);
    if (triggerBtn) setButtonSaving(triggerBtn, false, 'Feil ved lagring');
    if (!isAuto) {
      showToast(err.message || 'Kunne ikke lagre endringene. Sjekk konsollen.', 'error');
    }
    throw err;
  }
}

