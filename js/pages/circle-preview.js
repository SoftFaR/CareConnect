/* Simulated member view. Permissions are checked again when saving. */
(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  const member = id => CC.S().circle.members.find(m => m.id === id && m.status === 'active');
  const bookings = () => CC.myBookings().filter(b => ['active', 'confirmed', 'completed'].includes(b.status));
  const booking = id => bookings().find(b => b.id === id);
  CC.route('/circle/member/:id', { title: 'Family member preview', nav: '/circle', roles: ['seeker'], render(p, q) {
    const m = member(p.id), list = bookings(), b = booking(q.b) || list[0];
    if (!m) return CC.empty('lock-keyhole', 'Member unavailable', 'Only active circle members can be previewed.');
    const plan = b && CC.S().plans[b.id], reports = b ? CC.careHelpers.reportsOf([b.id]).slice().reverse() : [];
    return `<a class="btn ghost sm" href="#/circle">← Family circle</a>` +
      CC.pageHead('Family member preview', 'Simulate the information this circle member can access.') +
      `<section class="card tint mb-24"><div class="row">${CC.avatar(m.name)}<div><h2>${esc(m.name)}</h2><p class="muted">${esc(m.relation)}</p></div></div></section>
      ${list.length ? `<div class="field mb-16"><label for="circle-booking">Care record</label><select class="select" id="circle-booking" data-change="circleBooking" data-member="${esc(m.id)}">${CC.options(list.map(x => [x.id, x.recipientName + ' · ' + x.id]), b.id)}</select></div>` : ''}
      <div class="col gap-16">
      <section class="card"><h3>Care plan</h3>${!m.perms.plan ? '<p class="muted">Access to the care plan is disabled.</p>' : !plan ? '<p class="muted">No care plan has been shared.</p>' :
        `<p class="muted mt-8">Version ${plan.version} · ${esc(plan.recipient.name)}</p><ul class="list mt-16">${plan.routine.map(r => `<li>${I('clock', 'sm')}<span>${esc(r.time)} · ${esc(r.task)}</span></li>`).join('')}</ul>
        <p class="mt-16"><b>Likes:</b> ${esc(plan.prefs.likes || '—')}<br><b>Avoid:</b> ${esc(plan.prefs.avoid || '—')}</p>
        ${m.perms.editPlan ? `<form class="col gap-8 mt-16" data-form="circlePrefs" data-member="${esc(m.id)}" data-booking="${esc(b.id)}">
          ${CC.field('Likes', `<textarea class="textarea" name="likes" aria-label="Likes">${esc(plan.prefs.likes)}</textarea>`)}
          ${CC.field('Avoid', `<textarea class="textarea" name="avoid" aria-label="Avoid">${esc(plan.prefs.avoid)}</textarea>`)}
          <button class="btn primary" type="submit">Save preferences</button></form>` : ''}`}</section>
      <section class="card"><h3>Daily reports</h3>${!m.perms.reports ? '<p class="muted">Access to daily reports is disabled.</p>' : reports.length ?
        `<ul class="list mt-16">${reports.map(r => `<li><div><b>${CC.fmtDate(r.date)}</b><p>${esc(r.note)}</p></div></li>`).join('')}</ul>` : '<p class="muted">No reports yet.</p>'}</section>
      ${m.perms.alerts ? `<section class="card"><h3>Incident alerts</h3><ul class="list mt-16">${reports.filter(r => r.incident.has).map(r => `<li>${I('triangle-alert')}<span>${CC.fmtDate(r.date)} · ${esc(r.incident.text)}</span></li>`).join('') || '<li>No incident alerts.</li>'}</ul></section>` : ''}
      </div>`;
  } });
  CC.changes.circleBooking = el => CC.go('/circle/member/' + el.dataset.member, { b: el.value });
  CC.forms.circlePrefs = (f, d) => {
    const m = member(f.dataset.member), b = booking(f.dataset.booking), p = b && CC.S().plans[b.id];
    if (!m || !m.perms.plan || !m.perms.editPlan || !p) { CC.toast('Permission denied', 'err'); return; }
    const s = CC.S(); s.planVersions = s.planVersions || {};
    const versions = s.planVersions[b.id] = s.planVersions[b.id] || [];
    if (!versions.length) versions.push(JSON.parse(JSON.stringify(p)));
    p.prefs = { likes: (d.likes || '').trim(), avoid: (d.avoid || '').trim() };
    p.version++; p.updatedAt = Date.now(); p.updatedBy = m.name;
    p.acknowledgedAt = null; p.acknowledgedBy = '';
    p.changelog.push({ v: p.version, ts: p.updatedAt, by: m.name, note: 'Preferences updated' });
    versions.push(JSON.parse(JSON.stringify(p)));
    CC.save(); CC.toast('Changes saved'); CC.refresh();
  };
})();
