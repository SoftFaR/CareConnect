(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon, D = CC.data;

  CC.availGrid = (av, edit) => `<div class="slot-grid" role="group" aria-label="Weekly availability"><span></span>${D.days.map((d) => `<span class="h">${d[1]}</span>`).join('')}
    ${D.shifts.map((s) => `<span class="small strong">${s[1]}</span>${D.days.map((d) => { const on = (av[d[0]] || []).includes(s[0]); const lab = d[1] + ' ' + s[1].toLowerCase() + (on ? ', available' : ', not available'); return edit ? `<button type="button" class="slot ${on ? 'on' : ''}" data-action="toggleSlot" data-day="${d[0]}" data-shift="${s[0]}" aria-pressed="${on}" aria-label="${lab}">${on ? I('check', 'sm') : ''}</button>` : `<span class="slot ${on ? 'on' : ''}" role="img" aria-label="${lab}">${on ? I('check', 'sm') : ''}</span>`; }).join('')}`).join('')}</div>`;

  const VSTATE = { verified: ['Verified', 'ok', 'circle-check'], pending: ['In review', 'warn', 'clock'], none: ['Not submitted', '', 'circle-dashed'], rejected: ['Not approved', 'bad', 'circle-x'] };
  const VITEMS = [['identity', 'Identity', 'id-card'], ['background', 'Background check', 'file-search'], ['certificate', 'Certificates', 'award'], ['references', 'References', 'messages-square']];
  CC.verifyList = (c) => `<ul class="list">${VITEMS.map(([k, l, ic]) => { const s = VSTATE[c.verification[k]] || VSTATE.none; return `<li><span class="ico-badge" style="width:36px;height:36px">${I(ic, 'sm')}</span><div class="grow"><b>${l}</b></div><span class="badge ${s[1]}">${I(s[2])} ${s[0]}</span></li>`; }).join('')}</ul>`;

  CC.reviewsFor = (c) => {
    const S = CC.S();
    const fb = S.feedback.filter((f) => f.caregiverId === c.id && f.status === 'published' && !S.hiddenFeedback[f.id] && f.comment).map((f) => ({ by: f.by.split(' ')[0] + ' ' + (f.by.split(' ')[1] || '')[0] + '.', rating: Math.round((f.ratings.punctuality + f.ratings.communication + f.ratings.care + f.ratings.compatibility) / 4), text: f.comment, when: CC.rel(f.ts) }));
    const base = (c.reviewsList || []).map((r) => ({ by: r[0], rating: r[1], text: r[2], when: r[3] + ' days ago' }));
    return fb.concat(base);
  };

  CC.route('/caregiver/:id', { title: 'Care Profile Passport', nav: '/explore', render(p) {
    const S = CC.S(), c = CC.cg(p.id);
    if (!c) return CC.empty('user-x', 'Caregiver not found', 'This profile does not exist.', '<a class="btn primary" href="#/explore">Back to search</a>');
    const a = S.assessment, m = a && S.role === 'seeker' ? CC.score(c, a) : null, inCmp = S.compare.includes(c.id), reviews = CC.reviewsFor(c), pp = c.passport, unavailable = !CC.isVisible(c);
    return `<a class="btn ghost sm no-print" href="#/${m ? 'matches' : 'explore'}" style="margin-left:-12px">${I('arrow-left', 'sm')} Back</a>
    <div class="card mt-8"><div class="row wrap between top" style="gap:20px"><div class="row top" style="gap:18px">${CC.avatar(c.name, c.tone, 'lg')}<div><p class="muted small strong">Care Profile Passport</p><h1 style="font-size:clamp(1.6rem,3vw,2.2rem)">${esc(c.name)}</h1><p class="muted mt-8" style="max-width:56ch">${esc(c.headline)}</p><div class="row wrap gap-8 mt-16">${CC.verifyBadge(c)}${CC.stars(c.rating, c.reviews)}<span class="badge">${I('briefcase')} ${c.exp} years</span><span class="badge">${I('banknote')} ${CC.money(c.rate)}/hour</span></div></div></div>
      <div class="row wrap no-print">${S.role === 'seeker' ? `<button class="btn ${inCmp ? 'primary' : 'secondary'}" data-action="toggleCompare" data-id="${c.id}" aria-pressed="${inCmp}">${I(inCmp ? 'check' : 'git-compare')} ${inCmp ? 'In comparison' : 'Compare'}</button>${unavailable ? '' : `<a class="btn primary" href="#/book/${c.id}">${I('calendar-plus')} Book ${esc(c.name.split(' ')[0])}</a>`}` : ''}<button class="btn secondary" data-action="copyLink">${I('link')} Copy link</button><button class="btn secondary" data-action="printPage">${I('printer')} Print</button></div></div>
      ${unavailable ? `<div class="notice bad mt-16">${I('ban')}<span>This caregiver is not accepting new bookings right now.</span></div>` : ''}</div>
    <div class="split mt-24"><div class="col" style="gap:20px">
      <section class="card"><h3>About</h3><p class="mt-8">${esc(c.bio)}</p><div class="tag-list mt-16">${c.skills.map((n) => `<span class="tag">${esc(D.need(n))}</span>`).join('')}</div></section>
      <section class="card"><h3>How they work</h3><dl class="kv mt-16"><dt>Care style</dt><dd>${esc(pp.style)}</dd><dt>Communication</dt><dd>${esc(pp.communication)}</dd><dt>Languages</dt><dd>${esc(c.languages.join(', '))}</dd><dt>Areas served</dt><dd>${esc(c.areas.map(CC.areaLabel).join(', '))}</dd><dt>Categories</dt><dd>${esc(c.categories.map((x) => CC.category(x).name).join(', '))}</dd></dl></section>
      <section class="card"><h3>A typical visit</h3><ol class="mt-16" style="margin:0;padding-left:20px;display:grid;gap:8px">${pp.routine.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></section>
      <section class="card"><h3>Boundaries</h3><p class="muted small mt-8">What this caregiver will not do, stated up front.</p><ul class="list mt-16">${pp.boundaries.map((b) => `<li>${I('shield-alert', 'sm')}<span>${esc(b)}</span></li>`).join('')}</ul></section>
      <section class="card"><div class="panel-title"><h3>Reviews</h3>${CC.stars(c.rating, c.reviews)}</div>${reviews.length ? `<ul class="list">${reviews.map((r) => `<li>${CC.avatar(r.by, 5, 'sm')}<div><div class="row gap-8"><b>${esc(r.by)}</b><span class="stars">${'★'.repeat(r.rating)}</span><span class="muted xs">${esc(r.when)}</span></div><p class="small mt-8">${esc(r.text)}</p></div></li>`).join('')}</ul>` : '<p class="muted">No reviews yet. This caregiver recently joined.</p>'}${c.accuracy ? `<p class="xs muted mt-16">${c.accuracy}% of families said the compatibility score matched their experience.</p>` : ''}</section>
    </div>
    <div class="col" style="gap:20px">
      ${m ? `<section class="card" style="border-color:var(--terra-light)"><h3>Fit for ${esc(a.recipient.name)}</h3><div class="row mt-16" style="justify-content:center">${CC.ring(m.factors, m.total, { size: 150, stroke: 14, big: true })}</div><p class="center mt-8" style="text-align:center"><span class="badge ${m.band.cls}">${m.band.label}</span></p><div class="mt-16">${CC.legend(m)}</div></section>` : (S.role === 'seeker' ? `<section class="card tint"><h3>See your fit</h3><p class="muted small mt-8">Take the assessment to see how well ${esc(c.name.split(' ')[0])} matches your needs.</p><a class="btn primary mt-16 block" href="#/assessment">Take the assessment</a></section>` : '')}
      <section class="card"><div class="panel-title"><h3>Verification</h3></div>${CC.verifyList(c)}<p class="xs muted mt-16">Verification in this prototype is simulated. See <a href="#/safety">Trust and safety</a>.</p></section>
      <section class="card"><h3>Weekly availability</h3><div class="mt-16" style="overflow-x:auto">${CC.availGrid(c.availability, false)}</div></section>
      <section class="card"><h3>Certificates</h3>${pp.certs.length ? `<ul class="list mt-16">${pp.certs.map((x) => `<li>${I('award', 'sm')}<div><b>${esc(x[0])}</b><div class="muted small">${esc(x[1])}, ${x[2]}</div></div></li>`).join('')}</ul>` : '<p class="muted small mt-8">No certificates submitted yet.</p>'}</section>
      <section class="card"><h3>References</h3>${pp.refs.length ? `<ul class="list mt-16">${pp.refs.map((x) => `<li>${I('quote', 'sm')}<div><p class="small">${esc(x[1])}</p><p class="xs muted mt-8">${esc(x[0])}</p></div></li>`).join('')}</ul>` : '<p class="muted small mt-8">References not yet collected.</p>'}</section>
    </div></div>`;
  } });

  CC.actions.copyLink = async () => { try { await navigator.clipboard.writeText(location.href); CC.toast('Passport link copied'); } catch (e) { CC.toast('Copy the link from your address bar'); } };
})();
