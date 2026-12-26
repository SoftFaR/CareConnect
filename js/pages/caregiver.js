(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon, D = CC.data;
  const ov = () => { const S = CC.S(); return (S.cgOverrides[S.caregiverId] = S.cgOverrides[S.caregiverId] || {}); };
  const DN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

  /* visits generated from bookings for a given date */
  const visitsOn = (date, statuses) => {
    const day = DN[new Date(date + 'T12:00:00').getDay()];
    return CC.myBookings().filter((b) => statuses.includes(b.status) && b.days.includes(day) && b.startDate <= date && date <= new Date(new Date(b.startDate + 'T12:00:00').getTime() + b.weeks * 7 * 864e5).toISOString().slice(0, 10));
  };

  CC.dashboards.caregiver = () => {
    const S = CC.S(), c = CC.cg(S.caregiverId), H = CC.careHelpers, mine = CC.myBookings(), pending = mine.filter((b) => b.status === 'pending'), live = mine.filter((b) => ['active', 'confirmed'].includes(b.status));
    const today = CC.today(), visits = visitsOn(today, ['active', 'confirmed']), due = visits.filter((b) => !S.reports.some((r) => r.bookingId === b.id && r.date === today));
    const unack = live.filter((b) => { const p = H.planOf(b); return p && !(p.acknowledgedAt && (p.ackVersion == null || p.ackVersion === p.version)); });
    const v = CC.vlevel(c), fb = CC.reviewsFor(c).slice(0, 3);
    return CC.pageHead(`${CC.greeting()}, ${c.name.split(' ')[0]}`, 'Your requests, visits and reports at a glance.', `<a class="btn secondary" href="#/caregiver/${c.id}">${I('id-card')} View my passport</a>`) +
      (v.id !== 'full' ? `<div class="notice warn mb-24">${I('shield-alert')}<span style="flex:1">${v.id === 'rejected' ? 'One of your checks was not approved.' : 'Some verification checks are still open.'} Complete them to build family trust.</span><a class="btn secondary sm" href="#/profile?tab=verification">Open verification</a></div>` : '') +
      `<div class="grid g4 keep2">${CC.stat(pending.length, 'pending requests', 'inbox')}${CC.stat(live.length, 'active clients', 'users')}${CC.stat(due.length, 'reports due today', 'notebook-pen')}${CC.stat(c.rating ? c.rating.toFixed(1) : 'New', 'rating', 'star')}</div>
      <div class="split mt-24"><div class="col" style="gap:20px">
        <section class="card"><div class="panel-title"><h3>Requests waiting for you</h3><a href="#/bookings" class="small strong">All requests</a></div>${pending.length ? `<ul class="list">${pending.map((b) => `<li>${CC.avatar(b.seekerName, 1)}<div class="grow"><b>${esc(b.seekerName)}</b><div class="muted small">Care for ${esc(b.recipientName)} · ${esc(CC.daysLabel(b.days))}, ${esc(CC.shiftLabel(b.shift).toLowerCase())} · from ${CC.fmtDate(b.startDate)}</div></div><div class="row wrap"><button class="btn primary sm" data-action="bkAccept" data-id="${b.id}">Accept</button><a class="btn secondary sm" href="#/bookings/${b.id}">Review</a></div></li>`).join('')}</ul>` : '<p class="muted">No pending requests. New ones appear here.</p>'}</section>
        <section class="card"><div class="panel-title"><h3>Today’s visits</h3><span class="muted small">${CC.fmtDay(today)}</span></div>${visits.length ? `<ul class="list">${visits.map((b) => { const done = S.reports.some((r) => r.bookingId === b.id && r.date === today); return `<li><span class="badge">${esc(b.startTime)}</span><div class="grow"><b>${esc(b.recipientName)}</b><div class="muted small">${esc(CC.areaLabel(b.area))} · ${b.hours} hours · family: ${esc(b.seekerName)}</div></div>${done ? `<span class="badge ok">${I('check')} Report filed</span>` : `<a class="btn primary sm" href="#/care?tab=reports&b=${b.id}">Fill report</a>`}</li>`; }).join('')}</ul>` : '<p class="muted">No visits scheduled for today.</p>'}</section></div>
      <div class="col" style="gap:20px">${unack.length ? `<section class="card"><h3>Care plans to acknowledge</h3><ul class="list mt-16">${unack.map((b) => `<li>${I('clipboard-list', 'sm')}<div class="grow small"><b>${esc(b.recipientName)}</b><div class="muted xs">Updated plan waiting</div></div><a class="btn secondary sm" href="#/care?tab=plan&b=${b.id}">Read</a></li>`).join('')}</ul></section>` : ''}
        <section class="card"><h3>Recent feedback</h3>${fb.length ? `<ul class="list mt-16">${fb.map((r) => `<li>${I('quote', 'sm')}<div><p class="small">${esc(r.text)}</p><p class="xs muted mt-8">${esc(r.by)} · ${esc(r.when)}</p></div></li>`).join('')}</ul>` : '<p class="muted small mt-8">No feedback yet.</p>'}</section>
        <section class="card tint"><h3>Shortcuts</h3><div class="col gap-8 mt-16"><a class="btn secondary" href="#/schedule">${I('calendar-days')} My schedule</a><a class="btn secondary" href="#/profile">${I('id-card')} Edit profile and passport</a></div></section></div></div>`;
  };

  /* ---------- Schedule ---------- */
  CC.route('/schedule', { title: 'Schedule', nav: '/schedule', roles: ['caregiver'], render() {
    const S = CC.S(), c = CC.cg(S.caregiverId), days = [];
    for (let i = 0; i < 14; i++) { const d = new Date(Date.now() + i * 864e5).toISOString().slice(0, 10); days.push({ d, v: visitsOn(d, ['active', 'confirmed']), t: visitsOn(d, ['pending']) }); }
    const total = days.reduce((a, x) => a + x.v.length, 0);
    return CC.pageHead('Schedule', 'Your confirmed visits for the next two weeks, and the weekly hours families can book you for.') +
      `<div class="split"><section class="card"><div class="panel-title"><h3>Next 14 days</h3><span class="badge brand">${total} visits</span></div><ul class="list">${days.map((x) => `<li style="align-items:flex-start"><div style="width:96px;flex:none"><b>${CC.fmtDay(x.d)}</b>${x.d === CC.today() ? '<div class="badge brand" style="margin-top:4px">Today</div>' : ''}</div><div class="grow col gap-8">${x.v.concat(x.t).length ? x.v.map((b) => `<a href="#/bookings/${b.id}" class="row" style="text-decoration:none;color:inherit"><span class="badge">${esc(b.startTime)}</span><span class="small"><b>${esc(b.recipientName)}</b> · ${b.hours} h · ${esc(CC.areaLabel(b.area))}</span></a>`).join('') + x.t.map((b) => `<a href="#/bookings/${b.id}" class="row" style="text-decoration:none;color:inherit"><span class="badge warn">Tentative</span><span class="small">${esc(b.recipientName)} · ${esc(b.startTime)} · awaiting your reply</span></a>`).join('') : '<span class="muted small">Free</span>'}</div></li>`).join('')}</ul></section>
      <section class="card" style="position:sticky;top:84px"><h3>Weekly availability</h3><p class="muted small mt-8 mb-16">Tap to switch a slot on or off. Families see this on your passport and it affects your match scores.</p><div style="overflow-x:auto">${CC.availGrid(c.availability, true)}</div></section></div>`;
  } });
  CC.actions.toggleSlot = (el) => {
    const S = CC.S(), c = CC.cg(S.caregiverId), o = ov(), av = JSON.parse(JSON.stringify(o.availability || c.availability)), d = el.dataset.day, s = el.dataset.shift;
    av[d] = av[d] || []; const i = av[d].indexOf(s); if (i >= 0) av[d].splice(i, 1); else av[d].push(s); if (!av[d].length) delete av[d];
    o.availability = av; CC.save(); CC.refresh();
  };

  /* ---------- Profile ---------- */
  CC.route('/profile', { title: 'My profile', nav: '/profile', roles: ['caregiver'], render(p, q) {
    const S = CC.S(), c = CC.cg(S.caregiverId), tab = ['profile', 'passport', 'verification'].includes(q.tab) ? q.tab : 'profile';
    const T = [['profile', 'Professional profile', 'user'], ['passport', 'Care Profile Passport', 'id-card'], ['verification', 'Verification', 'shield-check']];
    const body = tab === 'profile' ? profileForm(c) : tab === 'passport' ? passportForm(c) : verifyTab(c);
    return CC.pageHead('My profile', 'What families see when they find you. Keep it honest and specific.', `<a class="btn secondary" href="#/caregiver/${c.id}">${I('eye')} Preview as a family</a>`) + `<div class="tabs" role="tablist">${T.map((t) => `<a role="tab" href="#/profile?tab=${t[0]}" aria-selected="${tab === t[0]}" ${tab === t[0] ? 'aria-current="true"' : ''}>${I(t[2], 'sm')} ${t[1]}</a>`).join('')}</div>${body}`;
  } });
  function profileForm(c) {
    return `<form class="card" data-form="profSave" novalidate style="max-width:880px"><div class="grid g2">${CC.field('Headline', `<input class="input" id="pr-head" name="headline" value="${esc(c.headline)}" maxlength="110">`, 'One line that says what you do best.', 'pr-head')}${CC.field('Years of experience', `<input class="input" id="pr-exp" type="number" min="0" max="50" name="exp" value="${c.exp}">`, '', 'pr-exp')}</div>
      <div class="mt-24">${CC.field('About you', `<textarea class="textarea" id="pr-bio" name="bio" style="min-height:120px">${esc(c.bio)}</textarea>`, '', 'pr-bio')}</div>
      <div class="grid g2 mt-24">${CC.field('Hourly rate (Rp)', `<input class="input" id="pr-rate" type="number" min="30000" max="300000" step="5000" name="rate" value="${c.rate}">`, 'Between Rp 30.000 and Rp 300.000.', 'pr-rate')}</div>
      <div class="field mt-24"><span class="lbl">Care categories</span>${CC.chips('categories', CC.S().categories.filter((x) => x.active).map((x) => [x.id, x.name]), c.categories)}</div>
      <div class="field mt-24"><span class="lbl">Care skills</span>${CC.chips('skills', D.needs.map((n) => [n[0], n[1]]), c.skills)}</div>
      <div class="field mt-24"><span class="lbl">Languages</span>${CC.chips('languages', D.languages.map((l) => [l, l]), c.languages)}</div>
      <div class="field mt-24"><span class="lbl">Areas you serve</span>${CC.chips('areas', D.areas.map((a) => [a[0], a[1]]), c.areas)}</div>
      <p class="err mt-16 hide" id="proferr" role="alert"></p><div class="row end mt-24"><button class="btn primary" type="submit">${I('save')} Save profile</button></div></form>`;
  }
  CC.forms.profSave = (f, d) => {
    const err = document.getElementById('proferr'), bad = (m, id) => { err.textContent = CC.t(m); err.classList.remove('hide'); const e = document.getElementById(id); e && e.focus(); };
    if (!d.headline.trim()) return bad('Add a headline.', 'pr-head'); if (d.bio.trim().length < 40) return bad('Write at least 40 characters about yourself.', 'pr-bio');
    if (!(+d.rate >= 30000 && +d.rate <= 300000)) return bad('Enter a rate between Rp 30.000 and Rp 300.000.', 'pr-rate');
    const cats = CC.arr(d.categories), skills = CC.arr(d.skills), areas = CC.arr(d.areas), langs = CC.arr(d.languages);
    if (!cats.length || !skills.length || !areas.length || !langs.length) return bad('Choose at least one category, skill, language and area.', 'pr-head');
    Object.assign(ov(), { headline: d.headline.trim(), bio: d.bio.trim(), exp: +d.exp || 0, rate: +d.rate, categories: cats, skills, areas, languages: langs }); CC.save(); CC.toast('Profile saved'); CC.refresh();
  };
  function passportForm(c) {
    const p = c.passport, lines = (a) => esc(a.join('\n'));
    return `<form class="card" data-form="passSave" novalidate style="max-width:880px"><p class="muted mb-24">The Care Profile Passport is what families compare. Be specific about how you work and what you will not do.</p>
      ${CC.field('Care style', `<textarea class="textarea" id="pp-style" name="style">${esc(p.style)}</textarea>`, '', 'pp-style')}<div class="mt-16">${CC.field('Communication with families', `<textarea class="textarea" id="pp-comm" name="communication">${esc(p.communication)}</textarea>`, '', 'pp-comm')}</div>
      <div class="grid g2 mt-16">${CC.field('A typical visit', `<textarea class="textarea" id="pp-routine" name="routine" style="min-height:120px">${lines(p.routine)}</textarea>`, 'One step per line.', 'pp-routine')}${CC.field('Boundaries', `<textarea class="textarea" id="pp-bound" name="boundaries" style="min-height:120px">${lines(p.boundaries)}</textarea>`, 'One per line. What you will not do.', 'pp-bound')}</div>
      <div class="grid g2 mt-16">${CC.field('Certificates', `<textarea class="textarea" id="pp-certs" name="certs" style="min-height:110px">${esc(p.certs.map((x) => x.join(' | ')).join('\n'))}</textarea>`, 'Format: Name | Issuer | Year', 'pp-certs')}${CC.field('References', `<textarea class="textarea" id="pp-refs" name="refs" style="min-height:110px">${esc(p.refs.map((x) => x.join(' | ')).join('\n'))}</textarea>`, 'Format: Who | What they said', 'pp-refs')}</div>
      <p class="err mt-16 hide" id="passerr" role="alert"></p><div class="row end mt-24"><button class="btn primary" type="submit">${I('save')} Save passport</button></div></form>`;
  }
  CC.forms.passSave = (f, d) => {
    const L = (t) => String(t || '').split('\n').map((x) => x.trim()).filter(Boolean), err = document.getElementById('passerr');
    if (!d.style.trim() || !d.communication.trim() || !L(d.routine).length || !L(d.boundaries).length) { err.textContent = CC.t('Fill in care style, communication, a typical visit and at least one boundary.'); err.classList.remove('hide'); return; }
    const certs = L(d.certs).map((l) => { const x = l.split('|').map((s) => s.trim()); return [x[0], x[1] || 'Not stated', +x[2] || new Date().getFullYear()]; }), refs = L(d.refs).map((l) => { const x = l.split('|').map((s) => s.trim()); return [x[0], x[1] || '']; }).filter((x) => x[1]);
    Object.assign(ov(), { passport: { style: d.style.trim(), communication: d.communication.trim(), routine: L(d.routine), boundaries: L(d.boundaries), certs, refs } }); CC.save(); CC.toast('Passport saved'); CC.refresh();
  };
  function verifyTab(c) {
    const items = [['identity', 'Identity', 'id-card', 'A government ID photo'], ['background', 'Background check', 'file-search', 'A police clearance letter (SKCK)'], ['certificate', 'Certificates', 'award', 'Training certificates'], ['references', 'References', 'messages-square', 'Contact details for a past family']], v = CC.vlevel(c);
    const ST = { verified: ['Verified', 'ok'], pending: ['In review', 'warn'], none: ['Not submitted', ''], rejected: ['Not approved', 'bad'] };
    return `<div class="card" style="max-width:880px"><div class="row wrap between mb-16"><h3>Verification status</h3>${CC.verifyBadge(c)}</div><p class="muted small mb-16">Submitting documents here is simulated. An administrator reviews each check in the admin role.</p><ul class="list">${items.map(([k, l, ic, what]) => { const s = c.verification[k]; return `<li><span class="ico-badge" style="width:38px;height:38px">${I(ic, 'sm')}</span><div class="grow"><b>${l}</b><div class="muted small">${what}</div>${c.verificationNotes?.[k] && s === 'rejected' ? `<p class="small">Reason: ${esc(c.verificationNotes[k])}</p>` : ''}</div><span class="badge ${ST[s][1]}">${ST[s][0]}</span>${s === 'none' || s === 'rejected' ? `<button class="btn primary sm" data-action="verSubmit" data-k="${k}" data-l="${l}">Submit (simulated)</button>` : ''}</li>`; }).join('')}</ul>${v.id === 'full' ? `<div class="notice ok mt-24">${I('badge-check')}<span>All four checks are verified. Families see the “Fully verified” badge.</span></div>` : ''}</div>`;
  }
  CC.actions.verSubmit = async (el) => {
    const ok = await CC.confirm(`Submit ${el.dataset.l.toLowerCase()} for review?`, 'In this prototype no file is uploaded. The check moves to “In review” and appears in the administrator’s verification queue.', 'Submit for review'); if (!ok) return;
    const o = ov(), c = CC.cg(CC.S().caregiverId); o.verification = Object.assign({}, c.verification, { [el.dataset.k]: 'pending' }); CC.save(); CC.toast('Submitted. An administrator will review it.'); CC.refresh();
  };
})();
