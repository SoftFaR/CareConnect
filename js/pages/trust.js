(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  const DIMS = [['punctuality', 'Punctuality'], ['communication', 'Communication'], ['care', 'Quality of care'], ['compatibility', 'Felt like a good fit']];
  const ACC = [['close', 'Very close: the score matched my experience'], ['roughly', 'Roughly right'], ['off', 'Off: the match was not as expected']];
  let fbB = null;

  const stars = (name, v) => `<div class="starin" data-name="${name}" role="radiogroup" aria-label="${name}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="${n <= v ? 'on' : ''}" data-action="star" data-name="${name}" data-v="${n}" role="radio" aria-checked="${n === v}" aria-label="${n} star${n > 1 ? 's' : ''}">${I('star')}</button>`).join('')}<input type="hidden" name="${name}" value="${v}"></div>`;
  CC.actions.star = (el) => { const g = el.closest('.starin'), v = +el.dataset.v; g.querySelector('input').value = v; g.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i < v); b.setAttribute('aria-checked', String(i + 1 === v)); }); };

  CC.route('/feedback', { title: 'Feedback', roles: ['seeker'], nav: '/feedback', render(p, q) {
    const S = CC.S(), list = CC.myBookings().filter((b) => ['active', 'completed'].includes(b.status));
    if (!list.length) return CC.pageHead('Feedback') + CC.empty('message-square-heart', 'No care to review yet', 'Once care has started you can rate the caregiver and tell us whether the compatibility score was right.', '<a class="btn primary" href="#/bookings">View bookings</a>');
    const b = list.find((x) => x.id === q.b) || list.find((x) => x.id === fbB) || list[0]; fbB = b.id;
    const c = CC.cg(b.caregiverId), ex = S.feedback.find((f) => f.bookingId === b.id && f.by === S.seeker.name), mine = S.feedback.filter((f) => f.by === S.seeker.name);
    const sc = b.matchSnapshot || null;
    return CC.pageHead('Feedback', 'Your rating helps other families, and your answer on the score helps us tune future matches.') +
      `${list.length > 1 ? `<div class="field mb-24" style="max-width:420px"><label for="fbsel">Booking</label><select class="select" id="fbsel" data-change="fbBooking">${list.map((x) => `<option value="${x.id}" ${x.id === b.id ? 'selected' : ''}>${esc(x.recipientName)} with ${esc(CC.cg(x.caregiverId).name)} (${CC.STATUS[x.status].label})</option>`).join('')}</select></div>` : ''}
      <div class="split"><div class="col" style="gap:20px">${ex ? `<section class="card"><div class="notice ok">${I('circle-check')}<span>Thank you. Your feedback for this booking was sent on ${CC.fmtDate(ex.ts)}.</span></div><dl class="kv mt-16">${DIMS.map((d) => `<dt>${d[1]}</dt><dd>${CC.stars(ex.ratings[d[0]])}</dd>`).join('')}<dt>Score accuracy</dt><dd>${esc((ACC.find((a) => a[0] === ex.accuracy) || [0, ''])[1])}</dd><dt>Comment</dt><dd>${esc(ex.comment || '—')}</dd></dl></section>` :
        `<form class="card" data-form="fbSend" data-b="${b.id}" novalidate><div class="row mb-24">${CC.avatar(c.name, c.tone)}<div><h3>Rate ${esc(c.name)}</h3><p class="muted small">Care for ${esc(b.recipientName)}</p></div></div>
          <div class="grid g2">${DIMS.map((d) => `<div class="field"><span class="lbl">${d[1]}</span>${stars(d[0], 0)}</div>`).join('')}</div>
          <fieldset class="fieldset mt-24"><legend class="lbl" style="font-weight:700;font-size:.9rem;margin-bottom:8px">${sc ? `We scored this match ${sc.total}/100. How accurate was that?` : 'How well did the match fit what you expected?'}</legend>${CC.chips('accuracy', ACC.map((a) => [a[0], a[1]]), ['close'], 'radio')}</fieldset>
          <div class="mt-24">${CC.field('Comment (optional)', '<textarea class="textarea" id="fb-comment" name="comment" placeholder="What went well? What could be better?"></textarea>', 'Please keep personal details out of your comment.', 'fb-comment')}</div>
          <p class="err mt-16 hide" id="fberr" role="alert"></p><div class="row end mt-24"><button class="btn primary" type="submit">${I('send')} Send feedback</button></div></form>`}</div>
        <div class="col" style="gap:20px"><section class="card tint"><h3>How feedback is used</h3><ul class="list mt-16"><li>${I('star', 'sm')}<span class="small">Ratings update the caregiver’s public rating.</span></li><li>${I('sliders-horizontal', 'sm')}<span class="small">“Was the score right?” is tracked per caregiver. ${c.accuracy ? `Today ${c.accuracy}% of families say it matched.` : 'This caregiver has no data yet.'}</span></li><li>${I('flag', 'sm')}<span class="small">Serious concerns go to the safety team through <a href="#/safety">Report a concern</a>.</span></li></ul></section>
          ${mine.length ? `<section class="card"><h3>Your feedback</h3><ul class="list mt-16">${mine.map((f) => `<li>${I('message-square-heart', 'sm')}<div><b class="small">${esc(CC.cg(f.caregiverId).name)}</b><div class="muted xs">${CC.fmtDate(f.ts)} · ${f.status === 'published' ? 'Published' : 'Hidden by moderator'}</div></div></li>`).join('')}</ul></section>` : ''}</div></div>`;
  } });
  CC.changes.fbBooking = (el) => CC.go('/feedback', { b: el.value });
  CC.forms.fbSend = (f, d) => {
    const err = document.getElementById('fberr');
    if (DIMS.some((x) => !+d[x[0]])) { err.textContent = CC.t('Give a star rating for every line.'); err.classList.remove('hide'); return; }
    const S = CC.S(), b = CC.bookingOf(f.dataset.b);
    S.feedback.push({ id: CC.uid('f'), bookingId: b.id, caregiverId: b.caregiverId, by: S.seeker.name, ratings: { punctuality: +d.punctuality, communication: +d.communication, care: +d.care, compatibility: +d.compatibility }, accuracy: d.accuracy, comment: (d.comment || '').trim(), ts: Date.now(), status: 'published' });
    CC.save(); CC.toast('Feedback sent. Thank you.'); CC.refresh();
  };

  /* ---------- Trust & Safety ---------- */
  const CHECKS = ['Read the caregiver’s Care Profile Passport, including boundaries', 'Check the verification badges and what is still in review', 'Agree the care plan and emergency contacts before the first visit', 'Be at home, or have a trusted adult there, for the first visit', 'Keep valuables and sensitive documents out of reach', 'Ask for a daily report and read it', 'Tell the family circle who the caregiver is and when they come'];
  CC.route('/safety', { title: 'Trust and safety', nav: '/safety', render() {
    const S = CC.S(), checks = (S.seen.safety = S.seen.safety || {}), done = CHECKS.filter((_, i) => checks[i]).length, mineC = S.complaints.filter((c) => c.by === (S.role === 'caregiver' ? CC.cg(S.caregiverId).name : S.seeker.name));
    return CC.pageHead('Trust and safety', 'How caregivers are checked, what families can do to stay safe, and how to raise a concern.') + CC.simNote('Verification, complaints and emergency tools here are prototype simulations, shown to explain how a real service would work.') +
      `<div class="grid g2 mt-24"><section class="card"><h3>Four checks, shown separately</h3><p class="muted small mt-8 mb-16">A caregiver is only labelled “Verified” when identity and background are both confirmed, and “Fully verified” when all four are.</p><ul class="list">${[['id-card', 'Identity', 'Government ID matched to the profile photo and name.'], ['file-search', 'Background check', 'Police clearance letter reviewed by our team.'], ['award', 'Certificates', 'Training certificates confirmed with the issuing body.'], ['messages-square', 'References', 'At least one past family contacted.']].map((x) => `<li><span class="ico-badge" style="width:38px;height:38px">${I(x[0], 'sm')}</span><div><b>${x[1]}</b><div class="muted small">${x[2]}</div></div></li>`).join('')}</ul></section>
      <section class="card"><div class="panel-title"><h3>Safety checklist for families</h3><span class="badge ${done === CHECKS.length ? 'ok' : 'brand'}">${done}/${CHECKS.length}</span></div><div class="progress mb-16"><i style="width:${(done / CHECKS.length) * 100}%"></i></div><div class="col gap-8">${CHECKS.map((c, i) => `<label class="row top" style="gap:12px"><input type="checkbox" style="width:20px;height:20px;margin-top:3px;accent-color:var(--terra-dark)" data-change="safetyCheck" data-i="${i}" ${checks[i] ? 'checked' : ''}><span class="small">${esc(c)}</span></label>`).join('')}</div></section></div>
      <div class="grid g2 mt-24"><section class="card"><h3>In an emergency</h3><p class="muted small mt-8">Contact local emergency services first, then inform the family circle. CareConnect cannot dispatch help.</p><div class="grid g2 keep2 mt-16" style="gap:10px">${[['112', 'General emergency'], ['119', 'Ambulance'], ['110', 'Police'], ['113', 'Fire']].map((x) => `<a class="card sm" href="tel:${x[0]}" style="text-decoration:none;color:inherit"><b style="font-size:1.5rem">${x[0]}</b><div class="muted small">${x[1]}</div></a>`).join('')}</div><p class="xs muted mt-16">112 is operated by local governments; coverage varies. <a href="https://layanan112.komdigi.go.id/tentang" target="_blank" rel="noreferrer">Komdigi service information</a></p></section>
        <section class="card"><h3>Report a concern</h3>${S.role === 'admin' ? `<p class="muted small mt-8">Administrators review concerns in the moderation queue.</p><a class="btn primary mt-16" href="#/admin/moderation">Open moderation</a>` : concernForm()}</section></div>
      ${mineC.length ? `<section class="card mt-24"><h3>Your reports</h3><ul class="list mt-16">${mineC.map((c) => `<li>${I('flag', 'sm')}<div class="grow"><b class="small">${esc(c.category)}</b> <span class="muted xs">· ${CC.fmtDate(c.createdAt)}</span><p class="small muted">${esc(c.text)}</p>${c.resolution ? `<p class="small mt-8"><b>Outcome:</b> ${esc(c.resolution)}</p>` : ''}</div><span class="badge ${c.status === 'resolved' ? 'ok' : c.status === 'review' ? 'brand' : 'warn'}">${c.status === 'review' ? 'In review' : c.status[0].toUpperCase() + c.status.slice(1)}</span></li>`).join('')}</ul></section>` : ''}`;
  } });
  function concernForm() {
    const S = CC.S(), bks = CC.myBookings();
    return `<form class="col mt-16" style="gap:14px" data-form="concern" novalidate>${CC.field('About which booking?', `<select class="select" id="cn-b" name="bookingId">${bks.length ? CC.options(bks.map((b) => [b.id, `${b.id} · ${S.role === 'caregiver' ? b.seekerName : CC.cg(b.caregiverId).name}`]), bks[0].id) : '<option value="">No bookings</option>'}</select>`, '', 'cn-b')}
      <div class="grid g2">${CC.field('Category', `<select class="select" id="cn-c" name="category">${CC.options(['Punctuality', 'Communication', 'Quality of care', 'Safety', 'Conduct', 'Billing', 'Other'], 'Communication')}</select>`, '', 'cn-c')}${CC.field('Seriousness', `<select class="select" id="cn-s" name="severity">${CC.options([['low', 'Low'], ['medium', 'Medium'], ['high', 'High: someone may be at risk']], 'low')}</select>`, '', 'cn-s')}</div>
      ${CC.field('What happened?', '<textarea class="textarea" id="cn-t" name="text" placeholder="Describe what happened, when, and what you would like to see happen"></textarea>', '', 'cn-t')}<p class="err hide" id="cnerr" role="alert"></p><button class="btn primary" type="submit">${I('send')} Send report</button></form>`;
  }
  CC.changes.safetyCheck = (el) => { const c = CC.S().seen.safety; c[el.dataset.i] = el.checked; CC.save(); CC.refresh(); };
  CC.forms.concern = (f, d) => {
    const err = document.getElementById('cnerr'), S = CC.S();
    if (!d.bookingId) { err.textContent = CC.t('You need a booking to report on. For anything urgent, call the emergency numbers above.'); err.classList.remove('hide'); return; }
    if (d.text.trim().length < 15) { err.textContent = CC.t('Please add a little more detail (at least 15 characters).'); err.classList.remove('hide'); return; }
    const b = CC.bookingOf(d.bookingId);
    S.complaints.unshift({ id: CC.uid('c'), bookingId: b.id, caregiverId: b.caregiverId, by: S.role === 'caregiver' ? CC.cg(S.caregiverId).name : S.seeker.name, category: d.category, severity: d.severity, text: d.text.trim(), status: 'open', createdAt: Date.now(), resolution: '' });
    CC.save(); CC.toast('Report sent to the safety team (simulation)'); CC.refresh();
  };
})();
