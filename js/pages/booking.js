(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon, D = CC.data;
  const TIMES = Array.from({ length: 17 }, (_, i) => String(6 + i).padStart(2, '0') + ':00');

  CC.setBookingStatus = (b, status, by, note) => {
    b.status = status; b.history.push({ status, ts: Date.now(), by, note: note || '' }); CC.save();
  };
  const cost = (c, d) => ({ visits: d.days.length * d.weeks, hours: d.days.length * d.weeks * d.hours, total: c.rate * d.hours * d.days.length * d.weeks });

  function summary(c, d) {
    const k = cost(c, d), issues = CC.bookingIssues(c, d);
    return `<div class="row">${CC.avatar(c.name, c.tone)}<div><b>${esc(c.name)}</b><div class="muted small">${CC.money(c.rate)} per hour</div></div></div><hr class="divider">
      <dl class="kv" style="grid-template-columns:110px 1fr"><dt>Visits</dt><dd>${k.visits} (${d.days.length} a week for ${d.weeks} weeks)</dd><dt>Hours</dt><dd>${k.hours} hours in total</dd><dt>Estimate</dt><dd><b style="font-size:1.3rem">${CC.money(k.total)}</b></dd></dl>
      ${issues.length ? `<div class="notice warn mt-16">${I('triangle-alert')}<span>${issues.map(x => esc(CC.t(x))).join('<br>')}</span></div>` : `<div class="notice ok mt-16">${I('circle-check')}<span>Visit hours fit the caregiver’s availability.</span></div>`}
      <p class="xs muted mt-16">Estimate only. No payment is taken in this prototype.</p>`;
  }
  const readForm = (f) => { const d = CC.formData(f); return { ...d, days: CC.arr(d.days), shift: d.shift || 'morning', hours: +d.hours || 4, weeks: +d.weeks || 4 }; };

  CC.route('/book/:id', { title: 'Book a caregiver', roles: ['seeker'], nav: '/explore', render(p) {
    const S = CC.S(), c = CC.cg(p.id), a = S.assessment;
    if (!c) return CC.empty('user-x', 'Caregiver not found', 'Choose a caregiver to book.', '<a class="btn primary" href="#/explore">Find care</a>');
    if (!CC.isVisible(c)) return CC.empty('ban', 'Not accepting bookings', `${c.name} is not accepting new bookings right now.`, '<a class="btn primary" href="#/explore">Find another caregiver</a>');
    const t = CC.isoDay(3), min = CC.isoDay(1);
    const d = { category: a && c.categories.includes(a.category) ? a.category : c.categories[0], startDate: t, startTime: '07:00', days: a ? a.days : ['mon', 'tue', 'wed', 'thu', 'fri'], shift: a ? a.shifts[0] : 'morning', hours: a ? a.hours : 4, weeks: 4 };
    const shiftDef = D.shifts.find((s) => s[0] === d.shift) || D.shifts[0];
    d.startTime = shiftDef[3];
    return `<a class="btn ghost sm" href="#/caregiver/${c.id}" style="margin-left:-12px">${I('arrow-left', 'sm')} Back to passport</a>${CC.pageHead('Request a booking', `Send a request to ${esc(c.name)}. They review the request and usually reply within a day.`)}${CC.simNote()}
    <div class="split mt-24"><form class="card" id="bookform" data-form="book" data-input="bookCalc" data-change="bookCalc" data-cg="${c.id}" novalidate>
      ${CC.field('Existing care recipient', `<select class="select" id="b-recipient" name="recipientId"><option value="">New recipient</option>${CC.options(Object.values(S.recipients).filter(r => r.seekerId === S.seeker.id).map(r => [r.id, r.name + ' · ' + r.id]), '')}</select>`, 'Choose an existing record to continue its care history.', 'b-recipient')}
      <div class="grid g2 mt-16">${CC.field('Who will receive care?', `<input class="input" id="b-rname" name="rname" value="${esc(a ? a.recipient.name : '')}" placeholder="Full name or nickname" autocomplete="off">`, '', 'b-rname')}
        ${CC.field('Care category', `<select class="select" id="b-cat" name="category">${CC.options(S.categories.filter((x) => x.active && c.categories.includes(x.id)).map((x) => [x.id, x.name]), d.category)}</select>`, '', 'b-cat')}</div>
      <div class="field mt-24"><span class="lbl">Days of the week</span>${CC.chips('days', D.days.map((x) => [x[0], x[1]]), d.days)}</div>
      <div class="field mt-24"><span class="lbl">Time of day</span>${CC.chips('shift', D.shifts.map((x) => [x[0], x[1] + ' (' + x[2] + ')']), d.shift, 'radio')}</div>
      <div class="grid g3 mt-24">${CC.field('Start date', `<input class="input" id="b-start" type="date" name="startDate" min="${min}" value="${t}">`, '', 'b-start')}
        ${CC.field('Arrival time', `<select class="select" id="b-time" name="startTime">${CC.options(TIMES, shiftDef[3])}</select>`, '', 'b-time')}
        ${CC.field('Hours per visit', `<select class="select" id="b-hours" name="hours">${CC.options([2, 3, 4, 5, 6, 8, 10, 12].map((h) => [h, h + ' hours']), d.hours)}</select>`, '', 'b-hours')}</div>
      <div class="grid g2 mt-24">${CC.field('How long?', `<select class="select" id="b-weeks" name="weeks">${CC.options([1, 2, 4, 8, 12].map((w) => [w, w + (w === 1 ? ' week' : ' weeks')]), d.weeks)}</select>`, '', 'b-weeks')}
        ${CC.field('Area', `<select class="select" id="b-area" name="area">${CC.options(D.areas, a && a.area ? a.area : S.seeker.area)}</select>`, '', 'b-area')}</div>
      <div class="mt-24">${CC.field('Notes for the caregiver (optional)', `<textarea class="textarea" id="b-notes" name="notes" placeholder="Anything that will help the first visit go well">${esc(a ? a.notes : '')}</textarea>`, 'Do not include phone numbers or full addresses in this prototype.', 'b-notes')}</div>
      <label class="row top mt-24" style="gap:12px"><input type="checkbox" name="consent" style="width:22px;height:22px;margin-top:2px;accent-color:var(--terra-dark)"><span class="small">I understand this is a simulation. No real booking is made and no payment is taken.</span></label>
      <p class="err mt-16 hide" id="bookerr" role="alert"></p>
      <div class="row end mt-24"><a class="btn secondary" href="#/caregiver/${c.id}">Cancel</a><button class="btn primary lg" type="submit">${I('send')} Send booking request</button></div></form>
      <aside class="card" style="position:sticky;top:84px" aria-label="Booking summary"><h3 class="mb-16">Summary</h3><div id="booksum">${summary(c, d)}</div></aside></div>`;
  } });
  CC.inputs.bookCalc = CC.changes.bookCalc = (el, e) => {
    const f = document.getElementById('bookform'); if (!f) return;
    const c = CC.cg(f.dataset.cg), r = readForm(f);
    if (e && e.target.name === 'recipientId') {
      const recipient = CC.S().recipients[e.target.value];
      f.elements.rname.value = recipient ? recipient.name : '';
      f.elements.rname.readOnly = !!recipient;
    }
    if (e && e.target.name === 'shift') { const def = D.shifts.find((s) => s[0] === r.shift); f.elements.startTime.value = def[3]; r.startTime = def[3]; }
    const summaryRoot = document.getElementById('booksum'); summaryRoot.innerHTML = summary(c, r); CC.icons(); CC.translate(summaryRoot);
  };
  CC.forms.book = (f, d) => {
    const S = CC.S(), c = CC.cg(f.dataset.cg), days = CC.arr(d.days), err = document.getElementById('bookerr');
    const bad = (m, id) => { err.textContent = CC.t(m); err.classList.remove('hide'); const el = document.getElementById(id); el && el.focus(); };
    if (!d.rname.trim()) return bad('Enter the name of the person who will receive care.', 'b-rname');
    if (!days.length) return bad('Select at least one day.', 'b-start');
    if (!d.startDate || d.startDate <= CC.today()) return bad('Choose a start date after today.', 'b-start');
    if (!d.consent) return bad('Tick the box to confirm you understand this is a simulation.', 'b-notes');
    const recipient = S.recipients[d.recipientId];
    if (d.recipientId && (!recipient || recipient.seekerId !== S.seeker.id)) return bad('Choose a recipient belonging to this family.', 'b-recipient');
    const snapshot = S.assessment && S.assessment.category === d.category && S.assessment.recipient.name === (recipient ? recipient.name : d.rname.trim()) ? JSON.parse(JSON.stringify(S.assessment)) : null;
    const issues = CC.bookingIssues(c, { ...d, assessmentSnapshot: snapshot, days, hours: +d.hours, weeks: +d.weeks });
    if (issues.length) return bad(issues.join(' '), 'b-time');
    const recipientId = recipient ? recipient.id : CC.uid('recipient');
    if (!recipient) S.recipients[recipientId] = { id: recipientId, seekerId: S.seeker.id, name: d.rname.trim() };
    const b = { id: CC.uid('b'), seekerId: S.seeker.id, seekerName: S.seeker.name, caregiverId: c.id, recipientId, recipientName: recipient ? recipient.name : d.rname.trim(), assessmentSnapshot: snapshot, matchSnapshot: snapshot ? CC.score(c, snapshot) : null, category: d.category, startDate: d.startDate, days, shift: d.shift, startTime: d.startTime, hours: +d.hours, weeks: +d.weeks, area: d.area, notes: d.notes.trim(), rate: c.rate, status: 'pending', createdAt: Date.now(), history: [{ status: 'pending', ts: Date.now(), by: S.seeker.name }] };
    b.estCost = c.rate * b.hours * days.length * b.weeks;
    S.bookings.unshift(b); S.compare = S.compare.filter((id) => id !== c.id); CC.save();
    CC.toast('Booking request sent (simulation)'); CC.go('/bookings/' + b.id);
  };

  /* ---------- List ---------- */
  let bf = 'all';
  const GROUPS = [['all', 'All'], ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['active', 'In care'], ['completed', 'Completed'], ['closed', 'Declined or cancelled']];
  const inGroup = (b, g) => g === 'all' || (g === 'closed' ? ['declined', 'cancelled'].includes(b.status) : b.status === g);
  const schedLine = (b) => `${CC.daysLabel(b.days)} · ${CC.shiftLabel(b.shift).toLowerCase()} ${CC.t('from')} ${b.startTime} · ${b.hours} ${CC.t('h')}`;
  function bookingRows() {
    const S = CC.S(), all = CC.myBookings().sort((x, y) => y.createdAt - x.createdAt), list = all.filter((b) => inGroup(b, bf));
    if (S.role === 'admin') {
      return list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Booking</th><th>Family</th><th>Caregiver</th><th>Schedule</th><th>Estimate</th><th>Status</th><th></th></tr></thead><tbody>${list.map((b) => `<tr><td data-label="Booking"><b>${b.id}</b><div class="muted xs">Created ${CC.fmtDate(b.createdAt)}</div></td><td data-label="Family">${esc(b.seekerName)}<div class="muted xs">for ${esc(b.recipientName)}</div></td><td data-label="Caregiver">${esc(CC.cg(b.caregiverId).name)}</td><td data-label="Schedule" class="small">${esc(schedLine(b))}<div class="muted xs">from ${CC.fmtDate(b.startDate)}</div></td><td data-label="Estimate">${CC.money(b.estCost)}</td><td data-label="Status">${CC.statusBadge(b.status)}</td><td class="actions"><a class="btn secondary sm" href="#/bookings/${b.id}">Manage</a></td></tr>`).join('')}</tbody></table></div>` : CC.empty('calendar-x', 'No bookings in this group', 'Choose another status filter.');
    }
    if (!list.length) return all.length ? CC.empty('calendar-x', 'No bookings in this group', 'Choose another status filter.') : (S.role === 'seeker' ? CC.empty('calendar-plus', 'No bookings yet', 'Find a caregiver you like and send a booking request.', '<a class="btn primary" href="#/' + (S.assessment ? 'matches' : 'explore') + '">Find care</a>') : CC.empty('inbox', 'No requests yet', 'New booking requests from families appear here.'));
    return `<div class="col" style="gap:14px">${list.map((b) => { const c = CC.cg(b.caregiverId), seeker = S.role === 'seeker';
      return `<article class="card"><div class="row between top wrap" style="gap:16px"><div class="row top">${CC.avatar(seeker ? c.name : b.seekerName, seeker ? c.tone : 1)}<div><h3><a href="#/bookings/${b.id}" style="color:inherit;text-decoration:none">${esc(seeker ? c.name : b.seekerName)}</a></h3><p class="muted small">Care for ${esc(b.recipientName)} · ${esc(CC.category(b.category).name)}</p><p class="small mt-8">${I('calendar', 'sm')} ${esc(schedLine(b))}</p><p class="muted xs">Starts ${CC.fmtDate(b.startDate)} · ${b.weeks} weeks · ${CC.money(b.estCost)} estimate</p></div></div><div class="col" style="align-items:flex-end;gap:10px">${CC.statusBadge(b.status)}<div class="row wrap end">${S.role === 'caregiver' && b.status === 'pending' ? `<button class="btn primary sm" data-action="bkAccept" data-id="${b.id}">${I('check', 'sm')} Accept</button><button class="btn danger sm" data-action="bkDecline" data-id="${b.id}">Decline</button>` : ''}<a class="btn secondary sm" href="#/bookings/${b.id}">Details</a></div></div></div></article>`; }).join('')}</div>`;
  }
  CC.route('/bookings', { title: 'Bookings', nav: '/bookings', roles: ['seeker', 'caregiver', 'admin'], render(p, q) {
    const S = CC.S(); if (q.f) bf = q.f;
    const mine = CC.myBookings(), title = S.role === 'caregiver' ? 'Booking requests' : S.role === 'admin' ? 'Booking management' : 'Your bookings';
    const sub = S.role === 'caregiver' ? 'Review requests from families, accept what fits your schedule and start care.' : S.role === 'admin' ? 'All bookings across the platform. Open one to review or override its status.' : 'Track each request from review to completed care.';
    return CC.pageHead(title, sub, S.role === 'seeker' ? `<a class="btn primary" href="#/${S.assessment ? 'matches' : 'explore'}">${I('plus')} New booking</a>` : '') +
      `<div class="pill-nav mb-24" role="tablist" aria-label="Filter by status">${GROUPS.map(([g, l]) => `<button class="btn ${bf === g ? 'primary' : 'secondary'} sm" role="tab" aria-selected="${bf === g}" data-action="bkFilter" data-g="${g}">${l} <span style="opacity:.75">${mine.filter((b) => inGroup(b, g)).length}</span></button>`).join('')}</div><div id="bklist">${bookingRows()}</div>`;
  } });
  CC.actions.bkFilter = (el) => { bf = el.dataset.g; CC.refresh(); };
  CC.actions.bkAccept = (el) => { const b = CC.bookingOf(el.dataset.id), me = CC.whoAmI(); const issues = CC.bookingIssues(CC.cg(b.caregiverId), b, b.id); if (issues.length) { CC.toast(issues.join(' '), 'err'); return; } CC.setBookingStatus(b, 'confirmed', me.name); CC.toast('Booking confirmed. The family can now share a care plan.'); CC.refresh(); };
  CC.actions.bkDecline = async (el) => {
    const r = await CC.modal({ title: 'Decline this request?', html: `<p class="muted mb-16">The family is told the request was declined so they can choose someone else.</p>${CC.field('Reason (optional)', '<textarea class="textarea" name="reason" id="dreason" placeholder="e.g. Not available on those days"></textarea>', '', 'dreason')}`, actions: [{ label: 'Keep request', value: false }, { label: 'Decline request', cls: 'danger', value: true, collect: true }] });
    if (!r) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'declined', CC.whoAmI().name, r.reason); CC.toast('Request declined'); CC.refresh();
  };

  /* ---------- Detail ---------- */
  const FLOW = [['pending', 'Requested'], ['confirmed', 'Confirmed'], ['active', 'In care'], ['completed', 'Completed']];
  CC.route('/bookings/:id', { title: 'Booking details', nav: '/bookings', render(p) {
    const S = CC.S(), b = CC.bookingOf(p.id);
    if (!b || (S.role === 'seeker' && b.seekerId !== S.seeker.id) || (S.role === 'caregiver' && b.caregiverId !== S.caregiverId)) return CC.empty('calendar-x', 'Booking not found', 'This booking is not available for your role.', '<a class="btn primary" href="#/bookings">Back to bookings</a>');
    const c = CC.cg(b.caregiverId), idx = FLOW.findIndex((f) => f[0] === b.status), closed = ['declined', 'cancelled'].includes(b.status);
    const q = `?b=${b.id}`;
    const who = S.role;
    let actions = '';
    if (who === 'caregiver') {
      if (b.status === 'pending') actions = `<button class="btn primary" data-action="bkAccept" data-id="${b.id}">${I('check')} Accept request</button><button class="btn danger" data-action="bkDecline" data-id="${b.id}">Decline</button>`;
      if (b.status === 'confirmed') actions = `<button class="btn primary" data-action="bkStart" data-id="${b.id}">${I('play')} Start care</button>`;
      if (b.status === 'active') actions = `<button class="btn secondary" data-action="bkComplete" data-id="${b.id}">${I('flag')} Complete booking</button>`;
    }
    if (who === 'seeker') {
      if (['pending', 'confirmed'].includes(b.status)) actions = `<button class="btn danger" data-action="bkCancel" data-id="${b.id}">Cancel booking</button>`;
      if (b.status === 'completed') actions = `<a class="btn primary" href="#/feedback?b=${b.id}">${I('message-square-heart')} Leave feedback</a>`;
    }
    const careLinks = ['confirmed', 'active', 'completed'].includes(b.status) && who !== 'admin' ? `<div class="grid g4 keep2 mt-24">${[['plan', 'Care Plan', 'clipboard-list'], ['reports', 'Daily reports', 'notebook-pen'], ['history', 'Care History', 'history'], ['handover', 'Handover notes', 'arrow-left-right']].map((x) => `<a class="card sm" style="text-decoration:none;color:inherit" href="#/care?tab=${x[0]}&b=${b.id}">${I(x[2], 'lg')}<b style="display:block" class="mt-8">${x[1]}</b></a>`).join('')}</div>` : '';
    const demoTip = who === 'seeker' && b.status === 'pending' ? `<div class="notice mt-24">${I('lightbulb')}<span style="flex:1">Demo tip: the caregiver normally confirms this. Switch to ${esc(c.name.split(' ')[0])} to accept the request yourself.</span><button class="btn secondary sm" data-action="actAsCg" data-cg="${c.id}" data-b="${b.id}">View as ${esc(c.name.split(' ')[0])}</button></div>` : who === 'caregiver' && b.status === 'confirmed' ? `<div class="notice mt-24">${I('lightbulb')}<span>Start care to begin daily reports. Filling in the first report also starts care automatically.</span></div>` : '';
    const adminBox = who === 'admin' ? `<section class="card mt-24"><h3>Admin override</h3><p class="muted small mt-8">Change the status if a caregiver or family cannot. This is recorded in the booking history.</p><div class="row wrap mt-16"><select class="select" id="adm-status" style="max-width:240px" aria-label="New status">${CC.options(Object.entries(CC.STATUS).map(([k, v]) => [k, v.label]), b.status)}</select><button class="btn primary" data-action="bkAdmin" data-id="${b.id}">Update status</button></div></section>` : '';
    return `<a class="btn ghost sm" href="#/bookings" style="margin-left:-12px">${I('arrow-left', 'sm')} All bookings</a>${CC.pageHead(`Booking ${b.id}`, `Care for ${esc(b.recipientName)} with ${esc(c.name)}`, CC.statusBadge(b.status))}
    <div class="card">${closed ? `<div class="notice bad">${I('circle-x')}<span>This booking was ${b.status}${b.history[b.history.length - 1].note ? ': ' + esc(b.history[b.history.length - 1].note) : '.'}</span></div>` : `<ol class="steps" aria-label="Booking progress">${FLOW.map((f, i) => `<li class="${i < idx ? 'done' : i === idx ? 'done now' : ''}">${f[1]}</li>`).join('')}</ol>`}</div>
    <div class="split mt-24"><section class="card"><h3>Details</h3><dl class="kv mt-16"><dt>Caregiver</dt><dd><a href="#/caregiver/${c.id}">${esc(c.name)}</a> ${CC.verifyBadge(c)}</dd><dt>Family</dt><dd>${esc(b.seekerName)}</dd><dt>Care for</dt><dd>${esc(b.recipientName)} · ${esc(CC.category(b.category).name)}</dd><dt>Schedule</dt><dd>${esc(schedLine(b))}</dd><dt>Starts</dt><dd>${CC.fmtDate(b.startDate)} for ${b.weeks} weeks</dd><dt>Area</dt><dd>${esc(CC.areaLabel(b.area))}</dd><dt>Estimate</dt><dd><b>${CC.money(b.estCost)}</b> <span class="muted xs">(${CC.money(b.rate)}/h, simulation)</span></dd>${b.notes ? `<dt>Notes</dt><dd>${esc(b.notes)}</dd>` : ''}</dl>${actions ? `<div class="row wrap mt-24">${actions}</div>` : ''}</section>
      <section class="card"><h3>History</h3><ul class="timeline mt-16">${b.history.slice().reverse().map((h) => `<li><span class="dot">${I((CC.STATUS[h.status] || {}).icon || 'circle', 'sm')}</span><b>${(CC.STATUS[h.status] || { label: h.status }).label}</b><div class="muted small">${CC.fmtDT(h.ts)} · ${esc(h.by)}${h.note ? ' · ' + esc(h.note) : ''}</div></li>`).join('')}</ul></section></div>${demoTip}${careLinks}${adminBox}`;
  } });
  CC.actions.bkStart = (el) => { const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'active', CC.whoAmI().name); CC.toast('Care started'); CC.refresh(); };
  CC.actions.bkComplete = async (el) => { if (!(await CC.confirm('Complete this booking?', 'The family can then leave feedback. Reports and history stay available.', 'Complete booking'))) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'completed', CC.whoAmI().name); CC.toast('Booking completed'); CC.refresh(); };
  CC.actions.bkCancel = async (el) => { if (!(await CC.confirm('Cancel this booking?', 'The caregiver will be told. You can book someone else afterwards.', 'Cancel booking', true))) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'cancelled', CC.whoAmI().name, 'Cancelled by family'); CC.toast('Booking cancelled'); CC.refresh(); };
  CC.actions.bkAdmin = (el) => {
    const b = CC.bookingOf(el.dataset.id), v = document.getElementById('adm-status').value;
    if (CC.S().role !== 'admin' || !b || !CC.STATUS[v]) return;
    if (v === b.status) { CC.toast('Status is already ' + CC.STATUS[v].label, 'err'); return; }
    if (['confirmed', 'active'].includes(v)) {
      const issues = CC.bookingIssues(CC.cg(b.caregiverId), b, b.id);
      if (issues.length) { CC.toast(issues.join(' '), 'err'); return; }
    }
    CC.setBookingStatus(b, v, 'Admin', 'Status set by administrator'); CC.audit('booking.status', b.id, v); CC.toast('Status updated'); CC.refresh();
  };
  CC.actions.actAsCg = (el) => CC.actAs('caregiver', el.dataset.cg, '/bookings/' + el.dataset.b);
})();
