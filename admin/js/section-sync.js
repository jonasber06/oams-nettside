// ==============================================================================
// OAMS CMS - Sikker seksjonslagring (Dirty Tracking + Optimistisk låsing)
// Hindrer stille overskriving når flere administratorer redigerer samtidig:
//   1. Sender kun seksjoner som faktisk er endret siden lasting/forrige lagring.
//   2. Sjekker `updated_at` i public.site_sections før oppdatering.
//   3. Viser en tydelig konflikt-melding dersom noen andre har lagret i mellomtiden.
// ==============================================================================

export class SectionConflictError extends Error {
  constructor(conflicts) {
    const names = conflicts.map(c => c.label || c.key).join(', ');
    super(`Konflikt: «${names}» ble endret av en annen administrator siden du åpnet siden.`);
    this.name = 'SectionConflictError';
    this.conflicts = conflicts;
  }
}

function stableStringify(value) {
  return JSON.stringify(value ?? null);
}

export function createSectionSync() {
  const versions = new Map();  // key -> updated_at (ISO string)
  const snapshots = new Map(); // key -> JSON string of last loaded/saved content

  function loadFromRows(rows) {
    versions.clear();
    if (!Array.isArray(rows)) return;
    rows.forEach((row) => {
      if (row && row.key) {
        versions.set(row.key, row.updated_at || null);
      }
    });
  }

  function recordSnapshots(entries) {
    if (!Array.isArray(entries)) return;
    entries.forEach(({ key, content }) => {
      if (key) {
        snapshots.set(key, stableStringify(content));
      }
    });
  }

  function dismissConflictBanner() {
    const existing = document.getElementById('adminConflictBanner');
    if (existing) existing.remove();
  }

  function showConflictBanner({ conflicts, onReload, onForceSave }) {
    dismissConflictBanner();

    const mainEl = document.querySelector('.admin-main');
    if (!mainEl) return;

    const names = conflicts.map(c => c.label || c.key).join(', ');

    const banner = document.createElement('div');
    banner.id = 'adminConflictBanner';
    banner.className = 'admin-conflict-banner';
    banner.setAttribute('role', 'alert');

    const textWrap = document.createElement('div');
    textWrap.className = 'admin-conflict-text';

    const title = document.createElement('strong');
    title.textContent = 'Lagring stoppet for å hindre overskriving';

    const desc = document.createElement('p');
    desc.textContent = `Seksjonen (${names}) ble oppdatert av en annen administrator etter at du åpnet denne siden. Velg om du vil laste inn siste versjon fra databasen eller overskrive med dine egne endringer.`;

    textWrap.appendChild(title);
    textWrap.appendChild(desc);

    const actions = document.createElement('div');
    actions.className = 'admin-conflict-actions';

    const reloadBtn = document.createElement('button');
    reloadBtn.type = 'button';
    reloadBtn.className = 'btn-admin btn-admin-secondary';
    reloadBtn.textContent = 'Last inn siste versjon';
    reloadBtn.addEventListener('click', async () => {
      dismissConflictBanner();
      if (typeof onReload === 'function') await onReload();
    });

    const overwriteBtn = document.createElement('button');
    overwriteBtn.type = 'button';
    overwriteBtn.className = 'btn-admin btn-admin-danger';
    overwriteBtn.textContent = 'Overskriv med mine endringer';
    overwriteBtn.addEventListener('click', async () => {
      dismissConflictBanner();
      if (typeof onForceSave === 'function') await onForceSave();
    });

    actions.appendChild(reloadBtn);
    actions.appendChild(overwriteBtn);

    banner.appendChild(textWrap);
    banner.appendChild(actions);

    const header = mainEl.querySelector('.admin-header');
    if (header && header.nextSibling) {
      mainEl.insertBefore(banner, header.nextSibling);
    } else {
      mainEl.prepend(banner);
    }

    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /**
   * Lagrer kun seksjoner som faktisk er endret (med optimistisk låsing på updated_at).
   *
   * @param {Object} supabaseClient
   * @param {Array<{ key: string, page: string, content: any, label?: string }>} sections
   * @param {{ force?: boolean, onReload?: Function, onForceSave?: Function }} [options]
   * @returns {Promise<{ savedKeys: string[], skippedKeys: string[] }>}
   */
  async function saveSections(supabaseClient, sections, { force = false, onReload = null, onForceSave = null } = {}) {
    const savedKeys = [];
    const skippedKeys = [];
    const conflicts = [];

    for (const section of sections) {
      const { key, page, content, label } = section;
      const serialized = stableStringify(content);

      // Dirty tracking: hopp over seksjoner som ikke er endret siden lasting/forrige lagring
      if (!force && snapshots.has(key) && snapshots.get(key) === serialized) {
        skippedKeys.push(key);
        continue;
      }

      const expectedUpdatedAt = versions.get(key);

      if (!force && expectedUpdatedAt) {
        // Betinget oppdatering: oppdater kun dersom updated_at fortsatt matcher det vi lastet inn
        const { data, error } = await supabaseClient
          .from('site_sections')
          .update({ page, content })
          .eq('key', key)
          .eq('updated_at', expectedUpdatedAt)
          .select('key, updated_at');

        if (error) throw error;

        if (!data || data.length === 0) {
          conflicts.push({ key, label: label || key });
          continue;
        }

        versions.set(key, data[0].updated_at || null);
        snapshots.set(key, serialized);
        savedKeys.push(key);
      } else {
        // Ny seksjon (finnes ikke i DB ennå) eller eksplisitt overskriving valgt av bruker
        const { data, error } = await supabaseClient
          .from('site_sections')
          .upsert({ key, page, content }, { onConflict: 'key' })
          .select('key, updated_at');

        if (error) throw error;

        versions.set(key, data?.[0]?.updated_at || null);
        snapshots.set(key, serialized);
        savedKeys.push(key);
      }
    }

    if (conflicts.length > 0) {
      showConflictBanner({ conflicts, onReload, onForceSave });
      throw new SectionConflictError(conflicts);
    }

    dismissConflictBanner();
    return { savedKeys, skippedKeys };
  }

  return {
    loadFromRows,
    recordSnapshots,
    saveSections,
    dismissConflictBanner
  };
}
