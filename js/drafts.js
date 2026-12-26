/* Keep unfinished forms in memory while navigating or changing language. */
(function () {
  const CC = window.CC, drafts = new Map();
  const key = f => [CC.S().role, CC.S().caregiverId, location.hash || '#/', f.dataset.form, f.id || '', f.dataset.record || '', f.querySelector('[name]')?.name || ''].join('|');
  function capture(f) {
    if (!f || !f.matches('form[data-form]')) return;
    const values = [];
    for (const el of f.elements) {
      if (!el.name || ['submit', 'button', 'file'].includes(el.type)) continue;
      values.push({ name: el.name, value: el.value, checked: el.checked, type: el.type });
    }
    drafts.set(key(f), { group: f.dataset.form, values });
  }
  CC.restoreDrafts = () => {
    document.querySelectorAll('form[data-form]').forEach(f => {
      const draft = drafts.get(key(f)); if (!draft) return;
      const positions = {};
      for (const v of draft.values) {
        const fields = [...f.elements].filter(el => el.name === v.name);
        if (v.type === 'checkbox' || v.type === 'radio') {
          const el = fields.find(x => x.value === v.value); if (el) el.checked = v.checked;
        } else {
          const i = positions[v.name] || 0; if (fields[i]) fields[i].value = v.value; positions[v.name] = i + 1;
        }
      }
      f.dispatchEvent(new Event('draftrestored', { bubbles: true }));
    });
  };
  CC.clearSubmittedDraft = f => {
    if (!f) return;
    const group = f.dataset.form;
    for (const [k, d] of drafts) if (d.group === group) drafts.delete(k);
  };
  CC.clearDrafts = () => drafts.clear();
  CC.discardDraftGroup = group => { for (const [k, d] of drafts) if (d.group === group) drafts.delete(k); };
  for (const event of ['input', 'change']) document.addEventListener(event, e => capture(e.target.closest('form[data-form]')), true);
  window.addEventListener('hashchange', () => CC.restoreDrafts());
  const toggle = CC.actions.toggleLanguage;
  CC.actions.toggleLanguage = () => { toggle(); CC.restoreDrafts(); };
  window.addEventListener('beforeunload', e => { if (drafts.size || CC._externalChange || CC._storageError) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('storage', e => {
    if (e.key !== 'careconnect.v1' && e.key !== null) return;
    CC._externalChange = true; CC.refresh(); CC.restoreDrafts();
  });
  CC.actions.reloadData = async () => {
    if (await CC.confirm('Reload data from the other tab?', 'Unsaved changes in this tab will be discarded. Export a backup first if needed.', 'Reload')) {
      CC.clearDrafts(); location.reload();
    }
  };
  for (const [action, group] of [['planCancel', 'planSave'], ['repCancel', 'repSave'], ['hoCancel', 'hoSave']]) {
    const fn = CC.actions[action]; if (fn) CC.actions[action] = (...args) => { CC.discardDraftGroup(group); return fn(...args); };
  }
  const toast = CC.toast;
  CC.toast = (message, type = 'ok') => { if (type === 'ok' && (CC._storageError || CC._externalChange)) return; toast(message, type); };
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.matches('.hero-photo, .care-photo img')) return;
    const parent = img.parentElement; if (!parent || parent.querySelector('.photo-fallback')) return;
    img.hidden = true; parent.classList.add('photo-missing');
    const label = document.createElement('span'); label.className = 'photo-fallback';
    const scene = img.src.includes('photo-1773227055624') ? 'movement' :
      img.src.includes('photo-1762955913084') ? 'conversation' : 'home';
    label.classList.add('photo-fallback-' + scene);
    label.setAttribute('role', 'img');
    label.setAttribute('aria-label', img.alt || CC.t('Care photo unavailable'));
    parent.appendChild(label);
  }, true);
})();
