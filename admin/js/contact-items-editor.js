// ==============================================================================
// OAMS CMS - Delt editor-komponent for kontaktpunkter (Adresse, E-post osv.)
// Brukes av både admin/js/editors/forside.js og admin/js/editors/kontakt-oss.js.
// ==============================================================================

import { escapeHtml } from './ui.js';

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

export function createContactItemsEditor({ containerId, getAutoSaver }) {
  let items = [];

  function syncFromDom() {
    const cards = document.querySelectorAll(`#${containerId} > .contact-editor-card`);
    cards.forEach((card, idx) => {
      if (items[idx]) {
        items[idx].title = card.querySelector('.ci-title-input')?.value.trim() || '';
        items[idx].text = card.querySelector('.ci-text-input')?.value.trim() || '';
        items[idx].link = card.querySelector('.ci-link-input')?.value.trim() || '';
        items[idx].icon = card.querySelector('.ci-icon-input')?.value || 'location';
        items[idx].visible = card.querySelector('.ci-visible-input')?.checked ?? true;
      }
    });
  }

  function moveItem(fromIndex, delta) {
    syncFromDom();
    const toIndex = fromIndex + delta;
    if (toIndex < 0 || toIndex >= items.length) return;

    const [moved] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, moved);
    render();
    getAutoSaver?.()?.trigger(250);
  }

  function render() {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (items.length === 0) {
      container.innerHTML = '<div style="color: var(--admin-text-muted); padding: 12px;">Ingen kontaktpunkter lagt inn ennå. Trykk «+ Legg til kontaktpunkt» over.</div>';
      return;
    }

    items.forEach((item, index) => {
      if (!item.id) item.id = crypto.randomUUID();

      const card = document.createElement('div');
      card.className = 'contact-editor-card';
      card.style.cssText = 'background: #f8fafc; border: 1px solid var(--admin-border); border-radius: var(--radius-sm); padding: 16px; margin-bottom: 12px;';

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div class="role-reorder-wrap" style="flex-direction: row; gap: 4px;">
              <button type="button" class="btn-reorder btn-move-up" title="Flytt opp" aria-label="Flytt opp" ${index === 0 ? 'disabled' : ''}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
              </button>
              <button type="button" class="btn-reorder btn-move-down" title="Flytt ned" aria-label="Flytt ned" ${index === items.length - 1 ? 'disabled' : ''}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
            </div>
            <strong style="font-size: 0.9rem;">Kontaktpunkt ${index + 1}</strong>
          </div>

          <div style="display: flex; align-items: center; gap: 12px;">
            <label style="display: flex; align-items: center; gap: 6px; font-size: 0.82rem; margin: 0; cursor: pointer;">
              <input type="checkbox" class="ci-visible-input" ${item.visible !== false ? 'checked' : ''}> Synlig på nettsiden
            </label>
            <button type="button" class="btn-admin btn-admin-danger delete-ci-btn" style="padding: 4px 8px; font-size: 0.75rem;">
              Slett
            </button>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Overskrift</label>
            <input type="text" class="form-control ci-title-input" value="${escapeHtml(item.title || '')}" placeholder="Adresse" required>
          </div>
          <div class="form-group">
            <label>Ikon</label>
            <select class="form-control ci-icon-input">
              <option value="location" ${item.icon === 'location' ? 'selected' : ''}>Kartnål (Adresse)</option>
              <option value="mail" ${item.icon === 'mail' ? 'selected' : ''}>Konvolutt (E-post)</option>
              <option value="phone" ${item.icon === 'phone' ? 'selected' : ''}>Telefon</option>
              <option value="syringe" ${item.icon === 'syringe' ? 'selected' : ''}>Sprøyte (Medisinsk)</option>
              <option value="calendar" ${item.icon === 'calendar' ? 'selected' : ''}>Kalender (Booking / Kurs)</option>
              <option value="info" ${item.icon === 'info' ? 'selected' : ''}>Info-ikon</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Tekst / visningsverdi (støtter linjeskift)</label>
            <textarea class="form-control ci-text-input" rows="2" placeholder="Domus Medica, Sognsvannsveien 9, 0372 Oslo" style="min-height: 62px;" required>${escapeHtml(item.text || '')}</textarea>
          </div>
          <div class="form-group">
            <label>Lenkeadresse (valgfritt)</label>
            <input type="text" class="form-control ci-link-input" value="${escapeHtml(item.link || '')}" placeholder="mailto:post@oams.no eller https://...">
          </div>
        </div>
      `;

      card.querySelector('.btn-move-up').addEventListener('click', () => moveItem(index, -1));
      card.querySelector('.btn-move-down').addEventListener('click', () => moveItem(index, 1));

      card.querySelector('.delete-ci-btn').addEventListener('click', () => {
        syncFromDom();
        if (confirm(`Er du sikker på at du vil slette "${item.title || 'dette kontaktpunktet'}"?`)) {
          items.splice(index, 1);
          render();
          getAutoSaver?.()?.trigger(100);
        }
      });

      container.appendChild(card);
    });
  }

  function addRow() {
    syncFromDom();
    items.push({
      id: crypto.randomUUID(),
      title: '',
      text: '',
      link: '',
      icon: 'mail',
      visible: true
    });
    render();
    getAutoSaver?.()?.trigger(300);

    const lastCard = document.querySelector(`#${containerId} > .contact-editor-card:last-child`);
    if (lastCard) {
      lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        lastCard.querySelector('.ci-title-input')?.focus({ preventScroll: true });
      }, 300);
    }
  }

  function setItems(rawItems) {
    const list = Array.isArray(rawItems) ? rawItems : DEFAULT_CONTACT_INFO.items;
    items = list.map(item => ({
      ...item,
      id: item.id || crypto.randomUUID(),
      visible: item.visible !== false
    }));
    render();
  }

  function getSerializedItems() {
    syncFromDom();
    return items.map((item, idx) => ({
      id: item.id || crypto.randomUUID(),
      title: item.title,
      text: item.text,
      link: item.link,
      icon: item.icon || 'location',
      visible: item.visible !== false,
      sort_order: idx + 1
    }));
  }

  return { setItems, addRow, syncFromDom, getSerializedItems };
}
