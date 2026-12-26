(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  const MOOD = ['', 'Struggling', 'Low', 'Okay', 'Good', 'Great'];
  const MEAL = [['good', 'Ate well'], ['partial', 'Ate a little'], ['refused', 'Refused'], ['n/a', 'Not applicable']];
  const TYPES = [['hygiene', 'Hygiene'], ['meal', 'Meal'], ['medication', 'Medication'], ['activity', 'Activity'], ['mobility', 'Mobility'], ['other', 'Other']];
  const TYPE_ICON = { hygiene: 'bath', meal: 'utensils', medication: 'pill', activity: 'footprints', mobility: 'accessibility', other: 'circle-dot' };
  const ELIGIBLE = ['confirmed', 'active', 'completed'];
  let careB = null, planEdit = false, pd = null, repOpen = false, editReport = null, hoOpen = false, hf = { type: 'all', q: '' }, scope = 'all';
  const planDrafts = new Map();
  CC.clearPlanDrafts = () => planDrafts.clear();

  const eligible = () => { const o = { active: 0, confirmed: 1, completed: 2 }; return CC.myBookings().filter((b) => ELIGIBLE.includes(b.status)).sort((a, b) => o[a.status] - o[b.status] || b.createdAt - a.createdAt); };
  const scopeBookings = (b) => { const S = CC.S(); return S.role === 'seeker' && scope === 'all' ? S.bookings.filter((x) => x.seekerId === b.seekerId && x.recipientId === b.recipientId && ELIGIBLE.includes(x.status)) : [b]; };
  const reportsOf = (ids) => CC.S().reports.filter((r) => ids.includes(r.bookingId)).sort((a, b) => a.date.localeCompare(b.date));
  const planOf = (b) => CC.S().plans[b.id];
  const lines = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean);

  /* ---------- Hub ---------- */
  CC.route('/care', { title: 'Care', nav: '/care', roles: ['seeker', 'caregiver'], render(p, q) {
    const S = CC.S(), list = eligible(), tab = ['plan', 'reports', 'history', 'handover'].includes(q.tab) ? q.tab : 'plan';
    if (!list.length) return CC.pageHead('Care') + CC.empty('clipboard-list', 'No active care yet', S.role === 'seeker' ? 'Once a caregiver confirms your booking, the care plan, reports, history and handover notes appear here.' : 'When you confirm a booking, its care plan and reports appear here.', `<a class="btn primary" href="#/bookings">${S.role === 'seeker' ? 'View bookings' : 'View requests'}</a>`);
    const b = list.find((x) => x.id === q.b) || list.find((x) => x.id === careB) || list[0];
    if (careB !== b.id) { careB = b.id; planEdit = false; repOpen = false; hoOpen = false; }
    const c = CC.cg(b.caregiverId), T = [['plan', 'Care Plan', 'clipboard-list'], ['reports', 'Daily Reports', 'notebook-pen'], ['history', 'Care History', 'history'], ['handover', 'Handover Notes', 'arrow-left-right']];
    let body = tab === 'plan' ? planTab(b) : tab === 'reports' ? reportsTab(b) : tab === 'history' ? historyTab(b) : handoverTab(b);
    return CC.pageHead('Care', 'One shared record: the plan, what happened each day, the full history and handovers between caregivers.') +
      `<div class="card sm mb-24"><div class="row wrap between"><div class="row">${CC.avatar(S.role === 'seeker' ? c.name : b.recipientName, S.role === 'seeker' ? c.tone : 1)}<div><b>${esc(b.recipientName)}</b><div class="muted small">${S.role === 'seeker' ? 'Caregiver: ' + esc(c.name) : 'Family: ' + esc(b.seekerName)} · ${CC.statusBadge(b.status)}</div></div></div>
        ${list.length > 1 ? `<div class="field" style="min-width:min(280px,100%)"><label class="sr" for="bsel">Booking</label><select class="select" id="bsel" data-change="careBooking" data-tab="${tab}">${list.map((x) => `<option value="${x.id}" ${x.id === b.id ? 'selected' : ''}>${esc(x.recipientName)} with ${esc(CC.cg(x.caregiverId).name)} (${CC.STATUS[x.status].label})</option>`).join('')}</select></div>` : ''}</div></div>
      <div class="tabs" role="tablist">${T.map((t) => `<a role="tab" href="${CC.href('/care', { tab: t[0], b: b.id })}" aria-selected="${tab === t[0]}" ${tab === t[0] ? 'aria-current="true"' : ''}>${I(t[2], 'sm')} ${t[1]}</a>`).join('')}</div>${body}`;
  }, after(p, q) { if (q.tab === 'history') drawCharts(); } });
  CC.changes.careBooking = (el) => CC.go('/care', { tab: el.dataset.tab, b: el.value });
  const bq = () => careB;

  /* ---------- Care Plan ---------- */
  function planTab(b) {
    const S = CC.S(), plan = planOf(b), mine = S.role === 'seeker';
    if (planEdit) return planForm(b);
    if (!plan) return mine ? CC.empty('clipboard-plus', 'No care plan yet', `Write down the routines, medication reminders and safety notes for ${b.recipientName}. ${CC.cg(b.caregiverId).name.split(' ')[0]} will see it before the first visit.`, '<button class="btn primary" data-action="planStart">Create care plan</button>') : CC.empty('clipboard-list', 'The family has not shared a care plan yet', 'You will be able to read and acknowledge it here once it is shared.');
    const ack = plan.acknowledgedAt && (plan.ackVersion == null || plan.ackVersion === plan.version), r = plan.recipient;
    return `<div class="row wrap between mb-24"><div class="row wrap gap-8"><span class="badge brand">Version ${plan.version}</span><span class="muted small">Updated ${CC.fmtDate(plan.updatedAt)} by ${esc(plan.updatedBy)}</span>${ack ? `<span class="badge ok">${I('check')} Acknowledged by ${esc(plan.acknowledgedBy)}</span>` : '<span class="badge warn">Not acknowledged yet</span>'}</div>
      <div class="row wrap no-print">${mine ? `<button class="btn primary" data-action="planStart">${I('pencil')} Edit plan</button>` : (!ack && b.status !== 'completed' ? `<button class="btn primary" data-action="planAck">${I('check')} I have read this plan</button>` : '')}<button class="btn secondary" data-action="printPage">${I('printer')} Print</button></div></div>
      <div class="split"><div class="col" style="gap:20px">
        <section class="card"><h3>About ${esc(r.name)}</h3><dl class="kv mt-16"><dt>Age</dt><dd>${esc(r.age || 'Not given')}</dd><dt>Conditions</dt><dd>${esc(r.conditions || 'None listed')}</dd><dt>Mobility</dt><dd>${esc(r.mobility || 'Not noted')}</dd><dt>Allergies</dt><dd>${esc(r.allergies || 'None listed')}</dd><dt>Diet</dt><dd>${esc(r.diet || 'No special diet')}</dd></dl></section>
        <section class="card"><h3>Goals</h3>${plan.goals.length ? `<ul class="list mt-16">${plan.goals.map((g) => `<li>${I('target', 'sm')}<span>${esc(g)}</span></li>`).join('')}</ul>` : '<p class="muted small mt-8">No goals set.</p>'}</section>
        <section class="card"><h3>Daily routine</h3><ul class="list mt-16">${plan.routine.map((t) => `<li><span class="ico-badge" style="width:36px;height:36px">${I(TYPE_ICON[t.type] || 'circle-dot', 'sm')}</span><div class="grow"><b>${esc(t.task)}</b></div><span class="badge">${esc(t.time)}</span></li>`).join('')}</ul></section>
        <section class="card"><h3>Safety notes</h3>${plan.safety.length ? `<ul class="list mt-16">${plan.safety.map((s) => `<li>${I('shield-alert', 'sm')}<span>${esc(s)}</span></li>`).join('')}</ul>` : '<p class="muted small mt-8">None listed.</p>'}</section></div>
      <div class="col" style="gap:20px">
        <section class="card"><h3>Medication reminders</h3><p class="xs muted mt-8">Reminders written by the family. Not medical advice.</p>${plan.meds.length ? `<ul class="list mt-16">${plan.meds.map((m) => `<li>${I('pill', 'sm')}<div class="grow"><b>${esc(m.name)}</b><div class="muted small">${esc(m.dose)}</div></div><span class="badge">${esc(m.time)}</span></li>`).join('')}</ul>` : '<p class="muted small mt-8">None listed.</p>'}</section>
        <section class="card"><h3>Preferences</h3><dl class="kv mt-16" style="grid-template-columns:90px 1fr"><dt>Likes</dt><dd>${esc(plan.prefs.likes || '—')}</dd><dt>Avoid</dt><dd>${esc(plan.prefs.avoid || '—')}</dd></dl></section>
        <section class="card"><h3>Emergency contacts</h3><ul class="list mt-16">${plan.contacts.map((c) => `<li>${I('phone', 'sm')}<div><b>${esc(c.name)}</b><div class="muted small">${esc(c.relation)} · ${esc(c.phone)}</div></div></li>`).join('')}</ul></section>
        <section class="card"><h3>Saved versions</h3>${(CC.S().planVersions?.[b.id] || []).slice().reverse().map(v => `<details class="mt-8"><summary>Version ${v.version} · ${CC.fmtDate(v.updatedAt)}</summary><p class="small">${esc(v.recipient.name)} · ${esc(v.recipient.conditions || 'No conditions listed')}</p><ul>${v.routine.map(t => `<li>${esc(t.time)} ${esc(t.task)}</li>`).join('')}</ul><p class="small">${v.meds.map(m => esc(m.name + ' ' + m.dose)).join(', ')}</p><p class="small">${v.safety.map(esc).join(' · ')}</p></details>`).join('') || '<p class="muted small">Versions are saved when the plan is next edited.</p>'}</section><section class="card"><h3>Change log</h3><ul class="list mt-16">${plan.changelog.slice().reverse().map((l) => `<li>${I('git-commit-horizontal', 'sm')}<div><b>v${l.v}</b> · ${esc(l.note)}<div class="muted xs">${CC.fmtDate(l.ts)} · ${esc(l.by)}</div></div></li>`).join('')}</ul></section></div></div>`;
  }
  CC.actions.planStart = () => {
    const b = CC.bookingOf(bq()), S = CC.S(), ex = planOf(b), a = S.assessment;
    pd = planDrafts.has(b.id) ? JSON.parse(JSON.stringify(planDrafts.get(b.id))) : ex ? JSON.parse(JSON.stringify(ex)) : { version: 0, recipient: { name: b.recipientName, age: b.assessmentSnapshot?.recipient?.age || '', conditions: '', mobility: '', allergies: '', diet: '' }, goals: [], routine: [{ time: '08:00', task: '', type: 'meal' }], meds: [], safety: [], contacts: [{ name: S.seeker.name, phone: S.seeker.phone, relation: 'Primary contact' }], prefs: { likes: '', avoid: '' }, changelog: [] };
    planEdit = true; CC.refresh(); CC.restoreDrafts?.();
  };
  CC.actions.planAck = () => { const b = CC.bookingOf(bq()), p = planOf(b), me = CC.whoAmI(); p.acknowledgedBy = me.name; p.acknowledgedAt = Date.now(); p.ackVersion = p.version; CC.save(); CC.toast('Plan acknowledged. The family can see it.'); CC.refresh(); };
  const grab = (d) => {
    const A = (k) => CC.arr(d[k]);
    pd.recipient = { name: (d.rname || '').trim(), age: d.rage || '', conditions: d.conditions || '', mobility: d.mobility || '', allergies: d.allergies || '', diet: d.diet || '' };
    pd.changeNote = d.changeNote || ''; pd.goals = lines(d.goals); pd.safety = lines(d.safety); pd.prefs = { likes: d.likes || '', avoid: d.avoid || '' };
    pd.routine = A('r_time').map((t, i) => ({ id: A('r_id')[i] || CC.uid('task'), time: t, task: (A('r_task')[i] || '').trim(), type: A('r_type')[i] || 'other' }));
    pd.meds = A('m_name').map((n, i) => ({ id: A('m_id')[i] || CC.uid('med'), name: n.trim(), dose: (A('m_dose')[i] || '').trim(), time: A('m_time')[i] || '' }));
    pd.contacts = A('c_name').map((n, i) => ({ name: n.trim(), phone: (A('c_phone')[i] || '').trim(), relation: (A('c_rel')[i] || '').trim() }));
  };
  const capturePlan = () => {
    const f = document.getElementById('planform'); if (!f || !pd) return;
    grab(CC.formData(f));
    for (const [name, items] of [['r_id', pd.routine], ['m_id', pd.meds]]) {
      [...f.querySelectorAll('[name="' + name + '"]')].forEach((el, i) => { if (items[i]) el.value = items[i].id; });
    }
    planDrafts.set(careB, JSON.parse(JSON.stringify(pd)));
  };
  document.addEventListener('input', e => { if (e.target.closest('#planform')) capturePlan(); });
  function planForm(b) {
    const r = pd.recipient, inp = (n, v, ph = '', cls = '') => `<input class="input ${cls}" name="${n}" value="${esc(v)}" placeholder="${esc(ph)}" aria-label="${esc(ph || n)}">`;
    return `<form id="planform" class="col" style="gap:20px" data-form="planSave" novalidate>
      <section class="card"><h3>About the person</h3><div class="grid g2 mt-16">${CC.field('Name', `<input class="input" id="pf-name" name="rname" value="${esc(r.name)}">`, '', 'pf-name')}${CC.field('Age', `<input class="input" id="pf-age" name="rage" type="number" min="0" max="110" value="${esc(r.age)}">`, '', 'pf-age')}${CC.field('Conditions', `<input class="input" id="pf-cond" name="conditions" value="${esc(r.conditions)}" placeholder="e.g. High blood pressure, knee arthritis">`, '', 'pf-cond')}${CC.field('Mobility', `<input class="input" id="pf-mob" name="mobility" value="${esc(r.mobility)}" placeholder="e.g. Walks with a cane">`, '', 'pf-mob')}${CC.field('Allergies', `<input class="input" id="pf-all" name="allergies" value="${esc(r.allergies)}">`, '', 'pf-all')}${CC.field('Diet', `<input class="input" id="pf-diet" name="diet" value="${esc(r.diet)}" placeholder="e.g. Low salt">`, '', 'pf-diet')}</div></section>
      <section class="card"><h3>Goals</h3>${CC.field('', `<textarea class="textarea" name="goals" aria-label="Goals, one per line" placeholder="One goal per line">${esc(pd.goals.join('\n'))}</textarea>`, 'One goal per line.')}</section>
      <section class="card"><div class="panel-title"><h3>Daily routine</h3><button type="button" class="btn secondary sm" data-action="planAdd" data-k="routine">${I('plus', 'sm')} Add task</button></div><div class="col gap-8">${pd.routine.map((t, i) => `<div class="grid" style="grid-template-columns:110px 1fr 140px 44px;gap:8px;align-items:center"><input type="hidden" name="r_id" value="${esc(t.id || '')}"><input class="input" type="time" name="r_time" value="${esc(t.time)}" aria-label="Time">${inp('r_task', t.task, 'Task, e.g. Breakfast and fluids')}<select class="select" name="r_type" aria-label="Type">${CC.options(TYPES, t.type)}</select><button type="button" class="icon-btn" data-action="planDel" data-k="routine" data-i="${i}" aria-label="Remove task">${I('trash-2', 'sm')}</button></div>`).join('')}</div></section>
      <section class="card"><div class="panel-title"><h3>Medication reminders</h3><button type="button" class="btn secondary sm" data-action="planAdd" data-k="meds">${I('plus', 'sm')} Add</button></div><p class="hint mb-16">Reminders only. Follow the doctor’s instructions.</p>${pd.meds.length ? `<div class="col gap-8">${pd.meds.map((m, i) => `<div class="grid" style="grid-template-columns:1fr 1fr 110px 44px;gap:8px;align-items:center"><input type="hidden" name="m_id" value="${esc(m.id || '')}">${inp('m_name', m.name, 'Medicine name')}${inp('m_dose', m.dose, 'Dose, e.g. 1 tablet')}<input class="input" type="time" name="m_time" value="${esc(m.time)}" aria-label="Time"><button type="button" class="icon-btn" data-action="planDel" data-k="meds" data-i="${i}" aria-label="Remove">${I('trash-2', 'sm')}</button></div>`).join('')}</div>` : '<p class="muted small">No reminders added.</p>'}</section>
      <section class="card"><h3>Safety notes</h3>${CC.field('', `<textarea class="textarea" name="safety" aria-label="Safety notes, one per line" placeholder="e.g. Fall risk in the bathroom">${esc(pd.safety.join('\n'))}</textarea>`, 'One note per line.')}</section>
      <section class="card"><h3>Preferences</h3><div class="grid g2 mt-16">${CC.field('Likes', `<textarea class="textarea" id="pf-likes" name="likes" style="min-height:70px">${esc(pd.prefs.likes)}</textarea>`, '', 'pf-likes')}${CC.field('Please avoid', `<textarea class="textarea" id="pf-avoid" name="avoid" style="min-height:70px">${esc(pd.prefs.avoid)}</textarea>`, '', 'pf-avoid')}</div></section>
      <section class="card"><div class="panel-title"><h3>Emergency contacts</h3><button type="button" class="btn secondary sm" data-action="planAdd" data-k="contacts">${I('plus', 'sm')} Add</button></div><div class="col gap-8">${pd.contacts.map((c, i) => `<div class="grid" style="grid-template-columns:1fr 1fr 1fr 44px;gap:8px;align-items:center">${inp('c_name', c.name, 'Name')}${inp('c_phone', c.phone, 'Phone')}${inp('c_rel', c.relation, 'Relationship')}<button type="button" class="icon-btn" data-action="planDel" data-k="contacts" data-i="${i}" aria-label="Remove contact">${I('trash-2', 'sm')}</button></div>`).join('')}</div></section>
      <section class="card">${CC.field('What changed? (optional)', `<input class="input" id="pf-note" name="changeNote" value="${esc(pd.changeNote || '')}" placeholder="${pd.version ? 'e.g. Moved medication to 09:00' : 'Plan created'}">`, 'Shown in the change log and care history.', 'pf-note')}<p class="err mt-16 hide" id="planerr" role="alert"></p><div class="row end mt-16"><button type="button" class="btn secondary" data-action="planCancel">Cancel</button><button class="btn primary" type="submit">${I('save')} Save plan${pd.version ? ' (v' + (pd.version + 1) + ')' : ''}</button></div></section></form>
      <style>@media(max-width:720px){#planform .grid[style*="grid-template-columns:"]{grid-template-columns:1fr 1fr!important}}</style>`;
  }
  const blankRow = { routine: { time: '12:00', task: '', type: 'other' }, meds: { name: '', dose: '', time: '08:00' }, contacts: { name: '', phone: '', relation: '' } };
  CC.actions.planAdd = (el) => { capturePlan(); pd[el.dataset.k].push(Object.assign({}, blankRow[el.dataset.k])); planDrafts.set(careB, JSON.parse(JSON.stringify(pd))); CC.refresh(); };
  CC.actions.planDel = (el) => { capturePlan(); pd[el.dataset.k].splice(+el.dataset.i, 1); planDrafts.set(careB, JSON.parse(JSON.stringify(pd))); CC.refresh(); };
  CC.actions.planCancel = () => { planDrafts.delete(careB); planEdit = false; pd = null; CC.refresh(); };
  CC.forms.planSave = (f, d) => {
    grab(d); const err = document.getElementById('planerr'); const bad = (m, id) => { err.textContent = CC.t(m); err.classList.remove('hide'); const e = document.getElementById(id); e && e.focus(); };
    if (!pd.recipient.name) return bad('Enter the name of the person receiving care.', 'pf-name');
    pd.routine = pd.routine.filter((t) => t.task); if (!pd.routine.length) return bad('Add at least one task to the daily routine.', 'pf-name');
    pd.meds = pd.meds.filter((m) => m.name); pd.contacts = pd.contacts.filter((c) => c.name);
    const S = CC.S(), b = CC.bookingOf(bq()), prev = planOf(b), v = (prev ? prev.version : 0) + 1;
    if (S.role !== 'seeker' || !CC.myBookings().some(x => x.id === b.id)) return;
    if (S.recipients[b.recipientId]) {
      S.recipients[b.recipientId].name = pd.recipient.name;
      S.bookings.filter(x => x.recipientId === b.recipientId).forEach(x => { x.recipientName = pd.recipient.name; });
    }
    const plan = Object.assign({}, pd, { version: v, updatedAt: Date.now(), updatedBy: S.seeker.name, acknowledgedAt: null, acknowledgedBy: '', changelog: (prev ? prev.changelog : []).concat([{ v, ts: Date.now(), by: S.seeker.name, note: (d.changeNote || '').trim() || (prev ? 'Plan updated' : 'Plan created') }]) });
    S.planVersions = S.planVersions || {};
    const versions = S.planVersions[b.id] = S.planVersions[b.id] || [];
    if (prev && !versions.length) versions.push(JSON.parse(JSON.stringify(prev)));
    versions.push(JSON.parse(JSON.stringify(plan)));
    S.plans[b.id] = plan; planDrafts.delete(b.id); CC.save(); planEdit = false; pd = null; CC.toast('Care plan saved (version ' + v + ')'); CC.refresh();
  };

  /* ---------- Daily reports ---------- */
  const moodBadge = (m) => `<span class="badge ${m >= 4 ? 'ok' : m === 3 ? 'info' : 'warn'}">${m}/5 ${CC.t(MOOD[m])}</span>`;
  function reportCard(r) {
    const done = r.tasks.filter((t) => t.status === 'done').length, cg = CC.cg(r.caregiverId);
    return `<article class="card sm"><details ${r.incident.has && r.incident.severity === 'serious' ? 'open' : ''}><summary style="cursor:pointer;list-style:none"><div class="row wrap between"><div class="row"><span class="ico-badge">${I('notebook-pen')}</span><div><b>${CC.fmtDay(r.date)}</b><div class="muted xs">by ${esc(cg.name)}</div></div></div><div class="row wrap gap-8">${moodBadge(r.mood)}${r.tasks.length ? `<span class="badge">${done}/${r.tasks.length} tasks</span>` : ''}${r.incident.has ? `<span class="badge ${r.incident.severity === 'serious' ? 'bad' : 'warn'}">${I('triangle-alert')} ${r.incident.severity === 'serious' ? 'Serious incident' : 'Minor incident'}</span>` : ''}</div></div>${r.note ? `<p class="small mt-16">${esc(r.note)}</p>` : ''}</summary>
      ${CC.S().role === 'caregiver' && r.caregiverId === CC.S().caregiverId && ['active','confirmed'].includes(CC.bookingOf(r.bookingId)?.status) ? `<button class="btn secondary sm mt-16" data-action="repEdit" data-id="${r.id}">Edit report</button>` : ''}
      <hr class="divider"><div class="grid g2"><div><b class="small">Meals and fluids</b><p class="small muted mt-8">Breakfast: ${esc((MEAL.find((m) => m[0] === r.meals.breakfast) || [0, '—'])[1])}<br>Lunch: ${esc((MEAL.find((m) => m[0] === r.meals.lunch) || [0, '—'])[1])}<br>Dinner: ${esc((MEAL.find((m) => m[0] === r.meals.dinner) || [0, '—'])[1])}<br>Water: ${r.water} glasses</p>${r.meds.length ? `<b class="small">Medication reminders</b><p class="small muted mt-8">${r.meds.map((m) => `${m.given ? '✓' : '✗'} ${esc(m.name)}`).join('<br>')}</p>` : ''}</div>
        <div>${r.tasks.length ? `<b class="small">Routine</b><ul class="list mt-8">${r.tasks.map((t) => `<li style="padding:6px 0">${I(t.status === 'done' ? 'circle-check' : t.status === 'partial' ? 'circle-dot' : 'circle-x', 'sm')}<span class="small">${esc(t.task)}${t.reason ? `<span class="muted"> — ${esc(t.reason)}</span>` : ''}</span></li>`).join('')}</ul>` : ''}${r.activities ? `<b class="small">Activities</b><p class="small muted mt-8">${esc(r.activities)}</p>` : ''}${r.incident.has ? `<div class="notice warn mt-16">${I('triangle-alert')}<span>${esc(r.incident.text)}</span></div>` : ''}</div></div></details></article>`;
  }
  function reportsTab(b) {
    const S = CC.S(), caregiver = S.role === 'caregiver', ids = scopeBookings(b).map((x) => x.id), rs = reportsOf(ids).reverse();
    const avg = rs.length ? (rs.reduce((a, r) => a + r.mood, 0) / rs.length).toFixed(1) : '–', inc = rs.filter((r) => r.incident.has).length;
    const canWrite = caregiver && ['confirmed', 'active'].includes(b.status);
    return `${CC.simNote('Reports in this prototype are saved in your browser only. Medication entries are reminders, not medical records.')}
      <div class="grid g3 keep2 mt-24"><div class="card sm stat"><b>${rs.length}</b><span>reports</span></div><div class="card sm stat"><b>${avg}</b><span>average mood (of 5)</span></div><div class="card sm stat"><b>${inc}</b><span>incident${inc === 1 ? '' : 's'} noted</span></div></div>
      ${caregiver ? `<div class="row between wrap mt-24 mb-16"><h3>${repOpen ? 'New daily care report' : 'Your reports'}</h3>${canWrite && !repOpen ? `<button class="btn primary" data-action="repOpen">${I('plus')} Fill today’s report</button>` : ''}</div>${repOpen ? repForm(b) : ''}` : '<h3 class="mt-24 mb-16">Reports</h3>'}
      ${!repOpen ? (rs.length ? `<div class="col gap-8">${rs.map(reportCard).join('')}</div>` : CC.empty('notebook-pen', 'No reports yet', caregiver ? (canWrite ? 'Fill in the first report at the end of the visit.' : 'Reports can be added once the booking is confirmed.') : 'Daily reports from the caregiver appear here after each visit.')) : ''}`;
  }
  CC.actions.repOpen = () => { editReport = null; repOpen = true; CC.refresh(); CC.restoreDrafts?.(); window.scrollTo(0, 0); };
  CC.actions.repEdit = (el) => {
    const r = CC.S().reports.find(x => x.id === el.dataset.id), b = r && CC.bookingOf(r.bookingId);
    if (!b || CC.S().role !== 'caregiver' || b.caregiverId !== CC.S().caregiverId || !['active', 'confirmed'].includes(b.status)) return;
    editReport = r.id; repOpen = true; CC.refresh(); CC.restoreDrafts?.(); window.scrollTo(0, 0);
  };
  CC.actions.repCancel = () => { repOpen = false; editReport = null; CC.refresh(); };
  function repForm(b) {
    const today = CC.today(), ex = CC.S().reports.find(r => r.bookingId === b.id && r.id === editReport);
    const plan = ex ? { routine: ex.tasks.map(t => ({ ...t, time: t.time || '' })), meds: ex.meds.map(m => ({ ...m, time: m.time || '' })) } : planOf(b);
    const sel = (n, v) => `<select class="select" name="${n}" aria-label="${n}">${CC.options(MEAL, v || 'good')}</select>`;
    return `<form class="card" id="repform" data-form="repSave" data-record="${esc(ex?.id || 'new')}" novalidate>${ex ? `<div class="notice mb-16">${I('info')}<span>Editing the selected report.</span></div>` : ''}
      <div class="grid g2">${CC.field('Date', `<input class="input" id="rp-date" type="date" name="date" max="${today}" value="${ex ? ex.date : today}" ${ex ? 'readonly' : ''}>`, '', 'rp-date')}${CC.field('Water (glasses)', `<input class="input" id="rp-water" type="number" min="0" max="20" name="water" value="${ex ? ex.water : 6}">`, '', 'rp-water')}</div>
      <fieldset class="fieldset mt-24"><legend class="lbl" style="font-weight:700;font-size:.9rem;margin-bottom:8px">Mood today</legend><div class="scale">${[1, 2, 3, 4, 5].map((m) => `<label><input type="radio" name="mood" value="${m}" ${(ex ? ex.mood : 4) === m ? 'checked' : ''}><span><b>${m}</b>${MOOD[m]}</span></label>`).join('')}</div></fieldset>
      <div class="grid g3 mt-24">${CC.field('Breakfast', sel('breakfast', ex && ex.meals.breakfast))}${CC.field('Lunch', sel('lunch', ex && ex.meals.lunch))}${CC.field('Dinner', sel('dinner', ex && ex.meals.dinner || 'n/a'))}</div>
      ${plan && plan.routine.length ? `<div class="mt-24"><h4>Routine from the care plan</h4><div class="col gap-8 mt-8">${plan.routine.map((t) => `<div class="grid" style="grid-template-columns:minmax(0,1fr) 130px;gap:8px;align-items:center"><span class="small"><b>${esc(t.time)}</b> ${esc(t.task)}</span><select class="select" name="t_${t.id}" aria-label="${esc(t.task)}">${CC.options([['done', 'Done'], ['partial', 'Partly done'], ['skipped', 'Skipped']], (ex && ex.tasks.find(x => x.id === t.id) || {}).status || 'done')}</select><input class="input" name="tr_${t.id}" value="${esc((ex && ex.tasks.find(x => x.id === t.id) || {}).reason || '')}" placeholder="Reason if not fully done" style="grid-column:1/-1" aria-label="Reason for ${esc(t.task)}"></div>`).join('')}</div></div>` : '<div class="notice mt-24">' + I('info') + '<span>No care plan yet, so routine tasks are skipped. The family can add one.</span></div>'}
      ${plan && plan.meds.length ? `<div class="mt-24"><h4>Medication reminders given</h4><p class="hint">Select only reminders actually given during the visit.</p><div class="chips mt-8">${plan.meds.map((m) => `<label class="chip-opt"><input type="checkbox" name="med" value="${m.id}" ${ex && ex.meds.some(x => x.id === m.id && x.given) ? 'checked' : ''}><span>${esc(m.name)} (${esc(m.time)})</span></label>`).join('')}</div></div>` : ''}
      <div class="mt-24">${CC.field('Activities', `<textarea class="textarea" id="rp-act" name="activities" style="min-height:70px" placeholder="What did you do together?">${esc(ex ? ex.activities : '')}</textarea>`, '', 'rp-act')}</div>
      <div class="grid g2 mt-24">${CC.field('Any incident or concern?', `<select class="select" id="rp-inc" name="incident">${CC.options([['none', 'No incident'], ['minor', 'Minor, no injury'], ['serious', 'Serious, family should be told now']], ex && ex.incident.has ? ex.incident.severity : 'none')}</select>`, '', 'rp-inc')}${CC.field('What happened?', `<textarea class="textarea" id="rp-inct" name="incidentText" style="min-height:70px" placeholder="Only if there was an incident">${esc(ex && ex.incident.text || '')}</textarea>`, '', 'rp-inct')}</div>
      <div class="mt-24">${CC.field('Note for the family', `<textarea class="textarea" id="rp-note" name="note" placeholder="A short summary of the visit">${esc(ex ? ex.note : '')}</textarea>`, '', 'rp-note')}</div>
      <p class="err mt-16 hide" id="reperr" role="alert"></p><div class="row end mt-24"><button type="button" class="btn secondary" data-action="repCancel">Cancel</button><button class="btn primary" type="submit">${I('send')} ${ex ? 'Save report' : 'Submit report'}</button></div></form>`;
  }
  CC.forms.repSave = async (f, d) => {
    const err = document.getElementById('reperr'), bad = (m, id) => { err.textContent = CC.t(m); err.classList.remove('hide'); const e = document.getElementById(id); e && e.focus(); };
    if (!d.date || d.date > CC.today()) return bad('Choose today or an earlier date.', 'rp-date');
    if (d.incident !== 'none' && !d.incidentText.trim()) return bad('Describe what happened so the family understands.', 'rp-inct');
    if (!d.note.trim() && !d.activities.trim()) return bad('Add a short note or activities so the family knows how the visit went.', 'rp-note');
    const S = CC.S(), b = CC.bookingOf(bq()), original = S.reports.find(r => r.id === editReport && r.bookingId === b.id);
    const plan = original ? { routine: original.tasks, meds: original.meds } : planOf(b), meds = CC.arr(d.med);
    if (S.role !== 'caregiver' || b.caregiverId !== S.caregiverId || !['confirmed', 'active'].includes(b.status)) return;
    if (d.date < b.startDate) return bad('The report date is before this booking started.', 'rp-date');
    const existing = S.reports.find(r => r.bookingId === b.id && r.date === d.date);
    if (existing && !original && !(await CC.confirm('Replace this report?', 'A report already exists for this date. Replace it with the current entries?', 'Replace report'))) return;
    const rep = { id: original ? original.id : CC.uid('rp'), bookingId: b.id, caregiverId: S.caregiverId, date: d.date, mood: +d.mood, meals: { breakfast: d.breakfast, lunch: d.lunch, dinner: d.dinner }, water: +d.water || 0,
      tasks: plan ? plan.routine.map((t) => ({ id: t.id, task: t.task, time: t.time || '', status: d['t_' + t.id] || 'done', reason: (d['tr_' + t.id] || '').trim() })) : [], meds: plan ? plan.meds.map((m) => ({ id: m.id, name: m.name, time: m.time || '', given: meds.includes(m.id) })) : [],
      activities: d.activities.trim(), incident: { has: d.incident !== 'none', severity: d.incident === 'none' ? '' : d.incident, text: d.incidentText.trim() }, note: d.note.trim(), createdAt: Date.now() };
    S.reports = S.reports.filter((r) => !(r.bookingId === b.id && r.date === d.date)); S.reports.push(rep);
    if (b.status === 'confirmed') CC.setBookingStatus(b, 'active', CC.whoAmI().name, 'First report filed');
    CC.save(); repOpen = false; editReport = null; CC.toast('Report submitted. The family can see it now.'); CC.refresh();
  };

  /* ---------- Care History ---------- */
  const HTYPES = [['all', 'Everything'], ['report', 'Reports'], ['plan', 'Plan changes'], ['booking', 'Bookings'], ['handover', 'Handovers'], ['feedback', 'Feedback'], ['alert', 'Incidents']];
  function histEvents(b) {
    const S = CC.S(), bs = scopeBookings(b), ids = bs.map((x) => x.id), ev = [];
    bs.forEach((x) => { const cg = CC.cg(x.caregiverId); x.history.forEach((h) => ev.push({ ts: h.ts, type: 'booking', icon: (CC.STATUS[h.status] || {}).icon || 'circle', title: `Booking ${(CC.STATUS[h.status] || { label: h.status }).label.toLowerCase()} · ${cg.name}`, detail: h.by + (h.note ? ' · ' + h.note : '') })); const p = S.plans[x.id]; p && p.changelog.forEach((l) => ev.push({ ts: l.ts, type: 'plan', icon: 'clipboard-list', title: `Care plan v${l.v}: ${l.note}`, detail: `${l.by} · with ${cg.name}` })); });
    S.reports.filter((r) => ids.includes(r.bookingId)).forEach((r) => ev.push({ ts: new Date(r.date + 'T12:00:00').getTime(), type: r.incident.has ? 'alert' : 'report', icon: r.incident.has ? 'triangle-alert' : 'notebook-pen', title: `Daily report · mood ${r.mood}/5 (${MOOD[r.mood]})`, detail: (r.incident.has ? 'Incident: ' + r.incident.text : r.note) + ' — ' + CC.cg(r.caregiverId).name }));
    S.handovers.filter((h) => ids.includes(h.bookingId)).forEach((h) => ev.push({ ts: h.createdAt, type: 'handover', icon: 'arrow-left-right', title: `Handover: ${h.fromName} to ${h.toName || 'next caregiver'}`, detail: h.reason }));
    S.feedback.filter((f) => ids.includes(f.bookingId)).forEach((f) => ev.push({ ts: f.ts, type: 'feedback', icon: 'message-square-heart', title: `Feedback sent for ${CC.cg(f.caregiverId).name}`, detail: f.comment }));
    return ev.sort((a, b) => b.ts - a.ts);
  }
  const hList = (b) => {
    const q = hf.q.toLowerCase(), ev = histEvents(b).filter((e) => (hf.type === 'all' || e.type === hf.type) && (!q || (e.title + ' ' + e.detail).toLowerCase().includes(q)));
    return ev.length ? `<ul class="timeline">${ev.map((e) => `<li><span class="dot ${e.type}">${I(e.icon, 'sm')}</span><b>${esc(e.title)}</b><div class="muted small">${CC.fmtDate(e.ts)}${e.detail ? ' · ' + esc(e.detail) : ''}</div></li>`).join('')}</ul>` : CC.empty('history', 'Nothing matches', 'Try another filter or search term.');
  };
  function historyTab(b) {
    const S = CC.S(), bs = scopeBookings(b), rs = reportsOf(bs.map((x) => x.id)), names = [...new Set(bs.map((x) => CC.cg(x.caregiverId).name))];
    return `<div class="row wrap between mb-24"><div class="muted small">${esc(b.recipientName)} · ${bs.length} booking${bs.length === 1 ? '' : 's'} · ${names.length} caregiver${names.length === 1 ? '' : 's'} (${esc(names.join(', '))})</div><div class="row wrap no-print">${S.role === 'seeker' ? `<select class="select" style="width:auto;min-height:40px" aria-label="History scope" data-change="histScope"><option value="all" ${scope === 'all' ? 'selected' : ''}>All caregivers</option><option value="this" ${scope === 'this' ? 'selected' : ''}>This booking only</option></select>` : ''}<button class="btn secondary" data-action="histExport">${I('download')} Download summary</button><button class="btn secondary" data-action="printPage">${I('printer')} Print</button></div></div>
      ${rs.length > 1 ? `<div class="grid g2 mb-24"><div class="card"><h3 class="mb-16">Mood over time</h3><div style="height:220px"><canvas id="moodChart" aria-label="Mood trend chart" role="img"></canvas></div></div><div class="card"><h3 class="mb-16">Routine completed</h3><div style="height:220px"><canvas id="taskChart" aria-label="Task completion chart" role="img"></canvas></div></div></div>` : ''}
      <div class="card"><div class="row wrap gap-8 mb-16 no-print"><div class="field grow" style="min-width:200px"><label class="sr" for="hq">Search history</label><input class="input" id="hq" type="search" placeholder="Search history, e.g. slipped, music" value="${esc(hf.q)}" data-input="hSearch"></div></div><div class="pill-nav mb-16 no-print" role="tablist" aria-label="Filter history">${HTYPES.map(([t, l]) => `<button class="btn ${hf.type === t ? 'primary' : 'secondary'} sm" role="tab" aria-selected="${hf.type === t}" data-action="hType" data-t="${t}">${l}</button>`).join('')}</div><div id="hlist">${hList(b)}</div></div>`;
  }
  CC.changes.histScope = (el) => { scope = el.value; CC.refresh(); };
  CC.inputs.hSearch = (el) => { hf.q = el.value; const l = document.getElementById('hlist'); l.innerHTML = hList(CC.bookingOf(bq())); CC.icons(); CC.translate(l); };
  CC.actions.hType = (el) => { hf.type = el.dataset.t; CC.refresh(); };
  function drawCharts() {
    const b = CC.bookingOf(bq()); if (!b) return; const rs = reportsOf(scopeBookings(b).map((x) => x.id)); if (rs.length < 2) return;
    const labels = rs.map((r) => new Date(r.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
    CC.chart('moodChart', { type: 'line', data: { labels, datasets: [{ label: CC.t('Mood'), data: rs.map((r) => r.mood), borderColor: '#34634D', backgroundColor: '#DCE9DF', tension: 0.3, pointRadius: 4, fill: false }] }, options: { maintainAspectRatio: false, scales: { y: { min: 1, max: 5, ticks: { stepSize: 1 } }, x: { ticks: { maxTicksLimit: 8 } } }, plugins: { legend: { display: false } } } });
    CC.chart('taskChart', { type: 'bar', data: { labels, datasets: [{ label: CC.t('% of routine done'), data: rs.map((r) => (r.tasks.length ? Math.round((r.tasks.filter((t) => t.status === 'done').length / r.tasks.length) * 100) : null)), backgroundColor: '#527B61', borderRadius: 6 }] }, options: { maintainAspectRatio: false, scales: { y: { min: 0, max: 100, ticks: { callback: (v) => v + '%' } }, x: { ticks: { maxTicksLimit: 8 } } }, plugins: { legend: { display: false } } } });
  }
  CC.actions.histExport = () => {
    const b = CC.bookingOf(bq()), rs = reportsOf(scopeBookings(b).map((x) => x.id)), plan = planOf(b), ev = histEvents(b);
    let t = `CARE SUMMARY for ${b.recipientName}\nGenerated ${CC.fmtDT(Date.now())} (CareConnect prototype, demo data)\n\n`;
    if (plan) t += `CARE PLAN v${plan.version}\nConditions: ${plan.recipient.conditions || '-'}\nMobility: ${plan.recipient.mobility || '-'}\nAllergies: ${plan.recipient.allergies || '-'}\nRoutine:\n${plan.routine.map((r) => `  ${r.time} ${r.task}`).join('\n')}\nSafety:\n${plan.safety.map((s) => '  - ' + s).join('\n')}\n\n`;
    t += `RECENT REPORTS (${rs.length} total)\n${rs.slice(-10).map((r) => `${r.date}  mood ${r.mood}/5  ${r.incident.has ? '[INCIDENT: ' + r.incident.text + '] ' : ''}${r.note}`).join('\n')}\n\nTIMELINE\n${ev.slice(0, 25).map((e) => `${CC.fmtDate(e.ts)}  ${e.title}`).join('\n')}\n`;
    CC.download('care-summary-' + b.recipientName.replace(/\W+/g, '-').toLowerCase() + '.txt', t); CC.toast('Summary downloaded');
  };

  /* ---------- Handover ---------- */
  const SECTIONS = [['rhythm', 'Daily rhythm', 'Wake time, meals, best and hardest times of day'], ['works', 'What works well', 'Things that calm, motivate or help'], ['avoid', 'What to avoid', 'Triggers, habits and phrases that upset'], ['health', 'Health and safety watch-outs', 'Falls, allergies, symptoms to watch'], ['family', 'Family communication', 'Who to call, how often, preferred format'], ['open', 'Open items', 'Decisions or tasks still pending']];
  function handoverTab(b) {
    const S = CC.S(), ids = scopeBookings(b).map((x) => x.id), recipientIds = S.bookings.filter((x) => x.seekerId === b.seekerId && x.recipientId === b.recipientId).map((x) => x.id);
    const list = S.handovers.filter((h) => (S.role === 'seeker' ? recipientIds : ids).includes(h.bookingId) || (S.role === 'caregiver' && h.toId === S.caregiverId && recipientIds.includes(h.bookingId))).sort((a, c) => c.createdAt - a.createdAt);
    return `<div class="row wrap between mb-24"><p class="muted" style="max-width:60ch">When the caregiver changes, handover notes carry over what works, what to avoid and what is still open, so the person does not have to start again.</p>${hoOpen ? '' : `<button class="btn primary" data-action="hoOpen">${I('plus')} Create handover note</button>`}</div>
      ${hoOpen ? hoForm(b) : ''}${!hoOpen ? (list.length ? `<div class="col" style="gap:16px">${list.map((h) => hoCard(h)).join('')}</div>` : CC.empty('arrow-left-right', 'No handover notes yet', 'Create a note when a caregiver finishes or changes. You can draft it from the care history in one click.')) : ''}`;
  }
  function hoCard(h) {
    const S = CC.S(), me = S.role === 'caregiver' && h.toId === S.caregiverId;
    return `<article class="card"><div class="row wrap between"><div class="row"><span class="ico-badge">${I('arrow-left-right')}</span><div><h3>${esc(h.fromName)} <span class="muted">to</span> ${esc(h.toName || 'next caregiver')}</h3><p class="muted small">${CC.fmtDate(h.createdAt)} · ${esc(h.reason)} · by ${esc(h.createdBy)}</p></div></div>${h.acknowledgedAt ? `<span class="badge ok">${I('check')} Read ${CC.fmtDate(h.acknowledgedAt)}</span>` : (me ? `<button class="btn primary sm" data-action="hoAck" data-id="${h.id}">${I('check', 'sm')} Mark as read</button>` : '<span class="badge warn">Not read yet</span>')}</div>
      <dl class="kv mt-16" style="grid-template-columns:200px 1fr">${SECTIONS.filter((s) => h[s[0]]).map((s) => `<dt>${s[1]}</dt><dd>${esc(h[s[0]])}</dd>`).join('')}</dl></article>`;
  }
  CC.actions.hoOpen = () => { hoOpen = true; CC.refresh(); };
  CC.actions.hoCancel = () => { hoOpen = false; CC.refresh(); };
  CC.actions.hoAck = (el) => { const h = CC.S().handovers.find((x) => x.id === el.dataset.id); h.acknowledgedAt = Date.now(); CC.save(); CC.toast('Marked as read'); CC.refresh(); };
  function hoForm(b) {
    const S = CC.S(), prev = [...new Set(S.bookings.filter((x) => x.seekerId === b.seekerId && x.recipientId === b.recipientId).map((x) => x.caregiverId))];
    return `<form class="card mb-24" id="hoform" data-form="hoSave" novalidate><div class="panel-title"><h3>New handover note for ${esc(b.recipientName)}</h3><button type="button" class="btn secondary sm" data-action="hoDraft">${I('wand-sparkles', 'sm')} Draft from care history</button></div>
      <div class="grid g3">${CC.field('From caregiver', `<select class="select" id="ho-from" name="fromId">${CC.options(prev.map((id) => [id, CC.cg(id).name]), S.role === 'caregiver' ? S.caregiverId : b.caregiverId)}</select>`, '', 'ho-from')}${CC.field('To caregiver', `<select class="select" id="ho-to" name="toId"><option value="">Not chosen yet</option>${CC.options(CC.caregivers().filter(CC.isVisible).map((c) => [c.id, c.name]), '')}</select>`, '', 'ho-to')}${CC.field('Reason', `<select class="select" id="ho-reason" name="reason">${CC.options(['Caregiver relocated', 'Schedule change', 'Family changed caregiver', 'Booking ended', 'Other'], 'Schedule change')}</select>`, '', 'ho-reason')}</div>
      <div class="grid g2 mt-24">${SECTIONS.map((s) => CC.field(s[1], `<textarea class="textarea" id="ho-${s[0]}" name="${s[0]}" placeholder="${esc(s[2])}"></textarea>`, '', 'ho-' + s[0])).join('')}</div>
      <p class="err mt-16 hide" id="hoerr" role="alert"></p><div class="row end mt-24"><button type="button" class="btn secondary" data-action="hoCancel">Cancel</button><button class="btn primary" type="submit">${I('save')} Save handover note</button></div></form>`;
  }
  CC.actions.hoDraft = () => {
    const b = CC.bookingOf(bq()), plan = planOf(b), rs = reportsOf(scopeBookings(b).map((x) => x.id)), set = (k, v) => { const e = document.querySelector(`#hoform [name="${k}"]`); if (e) e.value = v; };
    if (!plan && !rs.length) { CC.toast('There is no plan or report to draft from yet.', 'err'); return; }
    const recent = rs.slice(-10), avg = recent.length ? (recent.reduce((a, r) => a + r.mood, 0) / recent.length).toFixed(1) : null, inc = recent.filter((r) => r.incident.has), skipped = {};
    recent.forEach((r) => r.tasks.filter((t) => t.status !== 'done').forEach((t) => (skipped[t.task] = (skipped[t.task] || 0) + 1)));
    set('rhythm', (plan ? 'Routine: ' + plan.routine.map((t) => `${t.time} ${t.task}`).join('; ') + '. ' : '') + (avg ? `Average mood over the last ${recent.length} reports: ${avg}/5.` : ''));
    set('works', plan ? plan.prefs.likes : ''); set('avoid', plan ? plan.prefs.avoid : '');
    set('health', [plan && plan.recipient.allergies ? 'Allergies: ' + plan.recipient.allergies + '.' : '', plan ? plan.safety.join('. ') + '.' : '', inc.length ? 'Recent incidents: ' + inc.map((r) => `${r.date} ${r.incident.text}`).join(' | ') : ''].filter(Boolean).join(' '));
    set('family', plan ? plan.contacts.slice(0, 2).map((c) => `${c.name} (${c.relation}): ${c.phone}`).join('. ') : '');
    set('open', Object.keys(skipped).length ? 'Tasks often skipped or partial: ' + Object.entries(skipped).map(([k, v]) => `${k} (${v}x)`).join(', ') + '.' : '');
    CC.toast('Draft added. Edit anything before saving.');
  };
  CC.forms.hoSave = (f, d) => {
    const S = CC.S(), b = CC.bookingOf(bq()), err = document.getElementById('hoerr');
    if (!SECTIONS.some((s) => (d[s[0]] || '').trim())) { err.textContent = CC.t('Write at least one section, or use “Draft from care history”.'); err.classList.remove('hide'); return; }
    if (d.toId && d.toId === d.fromId) { err.textContent = CC.t('The incoming caregiver must be different from the outgoing one.'); err.classList.remove('hide'); return; }
    const h = { id: CC.uid('h'), bookingId: b.id, fromId: d.fromId, fromName: CC.cg(d.fromId).name, toId: d.toId, toName: d.toId ? CC.cg(d.toId).name : '', reason: d.reason, createdBy: CC.whoAmI().name, createdAt: Date.now(), acknowledgedAt: null };
    SECTIONS.forEach((s) => (h[s[0]] = (d[s[0]] || '').trim())); S.handovers.unshift(h); CC.save(); hoOpen = false; CC.toast('Handover note saved'); CC.refresh();
  };

  /* Exposed for dashboards */
  CC.careHelpers = { reportsOf, planOf, eligible, MOOD, moodBadge, reportCard, setCareBooking: (id) => (careB = id) };
})();
