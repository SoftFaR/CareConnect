(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon, D = CC.data;

  /* ---------- Shared caregiver card ---------- */
  CC.cgCard = (c, m, o = {}) => {
    const S = CC.S(), inCmp = S.compare.includes(c.id);
    const reasons = m ? `<div class="col gap-4">${m.strengths.slice(0, 2).map((f) => `<div class="reason">${I('circle-check', 'sm')}<span>${esc(CC.t(f.text))}</span></div>`).join('')}${m.gaps.slice(0, 1).map((f) => `<div class="reason gap">${I('circle-alert', 'sm')}<span>${esc(CC.t(f.text))}</span></div>`).join('')}</div>
      <details><summary class="small strong" style="cursor:pointer;color:var(--terra-dark)">${CC.t('Why')} ${m.total}? ${CC.t('See the full breakdown')}</summary><div class="row mt-16 wrap" style="gap:20px;align-items:flex-start">${CC.ring(m.factors, m.total, { size: 120, stroke: 13, big: true })}<div class="grow" style="min-width:240px">${CC.legend(m)}</div></div></details>` : '';
    return `<article class="card cg-card ${o.top ? 'top-match' : ''}" aria-label="${esc(c.name)}">
      <div class="head">${CC.avatar(c.name, c.tone, 'lg')}<div class="grow" style="min-width:0"><h3><a href="#/caregiver/${c.id}" style="color:inherit;text-decoration:none">${esc(c.name)}</a></h3><p class="muted small">${esc(c.headline)}</p><div class="row wrap gap-8 mt-8">${CC.verifyBadge(c)}${CC.stars(c.rating, c.reviews)}${m ? `<span class="badge ${m.band.cls}">${m.band.label}</span>` : ''}${o.top ? '<span class="badge brand">Best match</span>' : ''}</div></div>
      ${m ? `<div class="score">${CC.ring(m.factors, m.total, { size: 88, stroke: 9, label: CC.t('match') })}</div>` : ''}</div>
      <div class="tag-list">${c.categories.map((x) => `<span class="tag">${esc(CC.category(x).name)}</span>`).join('')}</div>
      <div class="row wrap small muted" style="gap:6px 18px"><span class="row gap-4">${I('banknote', 'sm')}${CC.money(c.rate)}/${CC.t('hour')}</span><span class="row gap-4">${I('briefcase', 'sm')}${c.exp} ${CC.t('years')}</span><span class="row gap-4">${I('map-pin', 'sm')}${esc(c.areas.slice(0, 2).map(CC.areaLabel).join(', '))}</span><span class="row gap-4">${I('languages', 'sm')}${esc(CC.localizedLanguages(c.languages))}</span></div>
      ${m && m.review ? `<div class="notice warn">${I('triangle-alert')}<span>${m.essential.length ? 'Missing essential skills: ' + esc(m.essential.map(D.need).join(', ')) : 'Review category, schedule, area or language before booking.'}</span></div>` : ''}
      ${reasons}
      <div class="row wrap" style="margin-top:auto"><a class="btn secondary sm" href="#/caregiver/${c.id}">${I('id-card', 'sm')} View passport</a>
        ${S.role === 'seeker' ? `<button class="btn ${inCmp ? 'primary' : 'secondary'} sm" data-action="toggleCompare" data-id="${c.id}" aria-pressed="${inCmp}">${I(inCmp ? 'check' : 'git-compare', 'sm')} ${inCmp ? 'Added to compare' : 'Compare'}</button><a class="btn primary sm" href="#/book/${c.id}">Book</a>` : ''}</div></article>`;
  };

  CC.actions.toggleCompare = (el) => {
    const S = CC.S(), id = el.dataset.id, i = S.compare.indexOf(id);
    if (i >= 0) S.compare.splice(i, 1);
    else if (S.compare.length >= 3) { CC.toast('You can compare up to three caregivers. Remove one first.', 'err'); return; }
    else S.compare.push(id);
    CC.save(); CC.refresh();
  };
  CC.actions.clearCompare = () => { CC.S().compare = []; CC.save(); CC.refresh(); };
  CC.compareBar = (path) => {
    const S = CC.S(); if (S.role !== 'seeker' || !S.compare.length || !(path === '/explore' || path === '/matches' || path.startsWith('/caregiver/'))) return '';
    return `<div class="compare-bar no-print" role="region" aria-label="Comparison"><span><b>${S.compare.length}</b> ${CC.t('of 3 selected')}<span class="muted xs" style="color:#D7DDD9;display:block">${esc(S.compare.map((id) => CC.cg(id).name.split(' ')[0]).join(', '))}</span></span>
      <a class="btn primary sm ${S.compare.length < 2 ? 'hide' : ''}" href="#/compare">Compare now</a><button class="btn sm" style="background:transparent;color:#fff;border-color:#ffffff55" data-action="clearCompare">Clear</button></div>`;
  };

  /* ---------- Explore: search + filters ---------- */
  let ex = { sort: '' };
  const FILTERS = ['q', 'cat', 'area', 'maxRate', 'lang', 'minRating', 'verified', 'day'];
  function exResults() {
    const S = CC.S(), a = S.assessment, f = ex;
    let list = CC.searchCaregivers(f).map((c) => ({ c, m: a ? CC.score(c, a) : null }));
    const sort = f.sort || (a ? 'match' : 'rating');
    list.sort((x, y) => sort === 'match' && a ? Number(x.m.review) - Number(y.m.review) || y.m.total - x.m.total : sort === 'rate' ? x.c.rate - y.c.rate : sort === 'exp' ? y.c.exp - x.c.exp : y.c.rating - x.c.rating || y.c.reviews - x.c.reviews);
    const topId = a && sort === 'match' && list.length ? list[0].c.id : null;
    return `<p class="muted small mb-16" role="status" aria-live="polite">${esc(CC.t(`${list.length} caregiver${list.length === 1 ? '' : 's'} found${a ? ` · scored for ${a.recipient.name}` : ''}`))}</p>` +
      (list.length ? `<div class="grid g2">${list.map((x) => CC.cgCard(x.c, x.m, { top: x.c.id === topId && !x.m.review && x.m.total >= 70 })).join('')}</div>` : CC.empty('search-x', 'No caregivers match these filters', 'Try removing a filter or searching a different skill, such as “dementia” or “infant”.', '<button class="btn secondary" data-action="exClear">Clear all filters</button>'));
  }
  CC.route('/explore', { title: 'Find care', nav: '/explore', render(params, q) {
    const S = CC.S(), a = S.assessment;
    if (CC._exHash !== location.hash) { ex = { sort: '' }; FILTERS.forEach((k) => { if (q[k]) ex[k] = q[k]; }); if (q.sort) ex.sort = q.sort; CC._exHash = location.hash; }
    const sort = ex.sort || (a ? 'match' : 'rating');
    const sel = (k, label, opts) => CC.field(label, `<select class="select" id="ex-${k}" name="${k}" data-change="exFilter"><option value="">Any</option>${CC.options(opts, ex[k])}</select>`, '', 'ex-' + k);
    return CC.pageHead('Find a caregiver', 'Search by name, skill or area, then narrow with filters. Take the assessment to see a compatibility score for each caregiver.', a ? `<a class="btn secondary" href="#/assessment?edit=1">${I('pencil')} Edit assessment</a>` : `<a class="btn primary" href="#/assessment">${I('clipboard-check')} Take the assessment</a>`) +
      (!a && S.role === 'seeker' ? `<div class="notice mb-16">${I('sparkles')}<span>Scores appear here after the two-minute care needs assessment. Until then, caregivers are sorted by rating.</span></div>` : '') +
      `<form class="card" id="exform" role="search" aria-label="Search and filter caregivers" onsubmit="return false"><div class="filterbar">
        ${CC.field('Search', `<input class="input" id="ex-q" name="q" type="search" placeholder="Name, skill, area… e.g. dementia, infant, Tebet" value="${esc(ex.q || '')}" data-input="exFilter" autocomplete="off">`, '', 'ex-q')}
        ${sel('cat', 'Care category', S.categories.filter((c) => c.active).map((c) => [c.id, c.name]))}
        ${sel('area', 'Area', D.areas)}
        ${sel('day', 'Available on', D.days.map((d) => [d[0], d[1]]))}
        ${sel('lang', 'Language', D.languages)}
        ${sel('maxRate', 'Max hourly rate', [[60000, 'Up to Rp 60.000'], [80000, 'Up to Rp 80.000'], [100000, 'Up to Rp 100.000'], [120000, 'Up to Rp 120.000']])}
        ${sel('minRating', 'Minimum rating', [[4.5, '4.5 and up'], [4.7, '4.7 and up'], [4.9, '4.9 and up']])}
        ${CC.field('Sort by', `<select class="select" id="ex-sort" name="sort" data-change="exFilter">${CC.options([...(a ? [['match', 'Best match']] : []), ['rating', 'Highest rating'], ['rate', 'Lowest rate'], ['exp', 'Most experience']], sort)}</select>`, '', 'ex-sort')}
        <label class="row gap-8" style="min-height:46px"><span class="switch"><input type="checkbox" name="verified" data-change="exFilter" ${ex.verified ? 'checked' : ''}><i></i></span><span class="small strong">Verified only</span></label>
        <div class="full"><button type="button" class="btn ghost sm" data-action="exClear">${I('x', 'sm')} Clear filters</button></div></div></form>
      <div class="mt-24" id="results">${exResults()}</div>`;
  } });
  const onFilter = (el) => { ex[el.name] = el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value; const r = document.getElementById('results'); if (r) { r.innerHTML = exResults(); CC.icons(); CC.translate(r); } };
  CC.inputs.exFilter = onFilter; CC.changes.exFilter = onFilter;
  CC.actions.exClear = () => { ex = { sort: '' }; CC.refresh(); };

  /* ---------- Assessment wizard ---------- */
  const STEPS = ['Who needs care', 'Care needs', 'Schedule', 'Preferences', 'Review'];
  const blank = (S) => ({ category: '', recipient: { name: '', age: '', relation: 'Parent' }, needs: [], days: ['mon', 'tue', 'wed', 'thu', 'fri'], shifts: ['morning'], hours: 4, languages: [], area: S.seeker.area, budgetMax: 100000, notes: '' });
  let wz = null;
  function capture() {
    const f = document.getElementById('wizform'); if (!f || !wz) return;
    const d = CC.formData(f), s = wz.step;
    if (s === 0) { if (d.category && d.category !== wz.d.category) { wz.d.category = d.category; wz.d.needs = []; wz.d.essentialNeeds = []; } wz.d.recipient = { name: (d.rname || '').trim(), age: d.rage || '', relation: d.relation || 'Parent' }; }
    if (s === 1) { wz.d.essentialNeeds = CC.arr(d.essentialNeeds); wz.d.needs = [...new Set([...CC.arr(d.needs), ...wz.d.essentialNeeds])]; wz.d.notes = d.notes || ''; }
    if (s === 2) { wz.d.days = CC.arr(d.days); wz.d.shifts = CC.arr(d.shifts); wz.d.hours = +d.hours || 4; }
    if (s === 3) { wz.d.languages = CC.arr(d.languages); wz.d.area = d.area || ''; wz.d.budgetMax = +d.budgetMax || 0; }
  }
  function validate() {
    const d = wz.d, s = wz.step;
    if (s === 0) { if (!d.category) return ['category', 'Choose the kind of care you need.']; if (!d.recipient.name) return ['rname', 'Enter the name of the person who needs care.']; if (d.recipient.age !== '' && (+d.recipient.age < 0 || +d.recipient.age > 110)) return ['rage', 'Enter an age between 0 and 110.']; }
    if (s === 1 && !d.needs.length) return ['needs', 'Select at least one care need so we can score fairly.'];
    if (s === 2) { if (!d.days.length) return ['days', 'Select at least one day.']; if (!d.shifts.length) return ['shifts', 'Select at least one time of day.']; }
    return null;
  }
  function stepBody() {
    const S = CC.S(), d = wz.d, cat = CC.category(d.category);
    if (wz.step === 0) return `<h2>Who needs care?</h2><p class="muted mt-8 mb-24">We use this to suggest the right kinds of support.</p>
      <fieldset class="fieldset"><legend class="sr">Care category</legend><div class="grid g2" id="f-category">${S.categories.filter((c) => c.active).map((c) => `<label class="choice-card"><input type="radio" name="category" value="${c.id}" ${d.category === c.id ? 'checked' : ''}><span class="box"><span class="ico-badge">${I(c.icon)}</span><span><b>${esc(c.name)}</b><span class="muted small" style="display:block">${esc(c.blurb)}</span></span></span></label>`).join('')}</div></fieldset>
      <div class="grid g3 mt-24">${CC.field('Name of the person', `<input class="input" id="rname" name="rname" value="${esc(d.recipient.name)}" placeholder="e.g. Pak Hartono" autocomplete="off">`, '', 'rname')}${CC.field('Age', `<input class="input" id="rage" name="rage" type="number" min="0" max="110" value="${esc(d.recipient.age)}" placeholder="e.g. 78">`, '', 'rage')}${CC.field('Your relationship', `<select class="select" id="relation" name="relation">${CC.options(['Parent', 'Grandparent', 'Spouse', 'Child', 'Sibling', 'Myself', 'Other'], d.recipient.relation)}</select>`, '', 'relation')}</div>`;
    if (wz.step === 1) return `<h2>What support is needed?</h2><p class="muted mt-8 mb-24">Showing needs for ${esc(cat.name.toLowerCase())}. Choose everything that applies. Caregivers who cover more of these score higher.</p>
      <div id="f-needs">${CC.chips('needs', cat.needs.map((n) => [n, D.need(n), (D.needs.find((x) => x[0] === n) || [])[2]]), d.needs)}</div>
      <fieldset class="fieldset mt-24"><legend class="lbl">Essential skills</legend><p class="hint mb-16">Mark any selected skills that must be present. A missing essential skill flags the match for review.</p>${CC.chips('essentialNeeds', cat.needs.map((n) => [n, D.need(n)]), d.essentialNeeds || [])}</fieldset>
      <div class="mt-24">${CC.field('Anything else a caregiver should know? (optional)', `<textarea class="textarea" id="notes" name="notes" placeholder="Routines, fears, things that help">${esc(d.notes)}</textarea>`, 'Do not include phone numbers or full addresses.', 'notes')}</div>`;
    if (wz.step === 2) return `<h2>When is care needed?</h2><p class="muted mt-8 mb-24">Pick the days and the time of day. You can fine-tune the exact start time when you book.</p>
      <div class="field" id="f-days"><span class="lbl">Days</span>${CC.chips('days', D.days.map((x) => [x[0], x[1]]), d.days)}</div>
      <div class="field mt-24" id="f-shifts"><span class="lbl">Time of day</span>${CC.chips('shifts', D.shifts.map((x) => [x[0], x[1] + ' (' + x[2] + ')']), d.shifts)}</div>
      <div class="mt-24" style="max-width:260px">${CC.field('Hours per visit', `<select class="select" id="hours" name="hours">${CC.options([2, 3, 4, 5, 6, 8, 10, 12].map((h) => [h, h + ' hours']), d.hours)}</select>`, '', 'hours')}</div>`;
    if (wz.step === 3) return `<h2>Preferences</h2><p class="muted mt-8 mb-24">All optional, but they sharpen the score.</p>
      <div class="field"><span class="lbl">Language the caregiver should speak</span>${CC.chips('languages', D.languages.map((l) => [l, l]), d.languages)}<span class="hint">Leave empty if you have no preference.</span></div>
      <div class="grid g2 mt-24">${CC.field('Area where care is needed', `<select class="select" id="area" name="area"><option value="">Not sure</option>${CC.options(D.areas, d.area)}</select>`, '', 'area')}${CC.field('Maximum hourly budget', `<select class="select" id="budgetMax" name="budgetMax">${CC.options([[60000, 'Up to Rp 60.000'], [80000, 'Up to Rp 80.000'], [100000, 'Up to Rp 100.000'], [120000, 'Up to Rp 120.000'], [0, 'No limit']], d.budgetMax)}</select>`, 'Rates are per hour, set by each caregiver.', 'budgetMax')}</div>`;
    const row = (l, v, s) => `<div class="row between top"><div><b>${l}</b><div class="muted small">${v}</div></div><button type="button" class="btn ghost sm" data-action="wizGo" data-step="${s}">Edit</button></div>`;
    return `<h2>Review your answers</h2><p class="muted mt-8 mb-24">Check everything, then see your matches. You can edit the assessment any time.</p><div class="col gap-16">
      ${row('Person and category', `${esc(d.recipient.name)}${d.recipient.age !== '' ? ', ' + esc(d.recipient.age) : ''} · ${esc(d.recipient.relation)} · ${esc(cat.name)}`, 0)}<hr class="divider" style="margin:0">
      ${row('Care needs', esc(d.needs.map(D.need).join(', ')) + (d.notes ? `<br>Note: ${esc(d.notes)}` : ''), 1)}<hr class="divider" style="margin:0">
      ${row('Schedule', `${esc(CC.daysLabel(d.days))}, ${esc(d.shifts.map(CC.shiftLabel).join(' and ').toLowerCase())}, ${d.hours} hours per visit`, 2)}<hr class="divider" style="margin:0">
      ${row('Preferences', `${d.languages.length ? esc(d.languages.join(', ')) : 'Any language'} · ${d.area ? esc(CC.areaLabel(d.area)) : 'Any area'} · ${d.budgetMax ? 'up to ' + CC.money(d.budgetMax) + '/hour' : 'no budget limit'}`, 3)}</div>`;
  }
  CC.route('/assessment', { title: 'Care needs assessment', roles: ['seeker'], nav: '/explore', render(params, q) {
    const S = CC.S();
    if (!wz || ((q.edit || q.cat || q.new) && CC._wzHash !== location.hash)) { CC._wzHash = location.hash; wz = { step: 0, d: S.assessment ? JSON.parse(JSON.stringify(S.assessment)) : blank(S) }; if (q.cat && S.categories.some((c) => c.id === q.cat) && wz.d.category !== q.cat) { wz.d.category = q.cat; if (!S.assessment || wz.d.category !== S.assessment.category) wz.d.needs = []; wz.d.essentialNeeds = []; } }
    const last = wz.step === STEPS.length - 1;
    return `<div class="wizard"><p class="muted small mb-16">Step ${wz.step + 1} of ${STEPS.length}: ${STEPS[wz.step]}</p><div class="wiz-steps" aria-hidden="true">${STEPS.map((s, i) => `<i class="${i <= wz.step ? 'on' : ''}"></i>`).join('')}</div>
      <form class="card" id="wizform" data-form="wizNext" novalidate style="padding:clamp(20px,4vw,36px)">${stepBody()}<p class="err mt-16 hide" id="wizerr" role="alert"></p>
        <div class="wiz-foot">${wz.step > 0 ? '<button type="button" class="btn secondary" data-action="wizBack">Back</button>' : '<span></span>'}<button class="btn primary" type="submit">${last ? 'Show my matches' : 'Continue'}</button></div></form></div>`;
  } });
  CC.actions.wizBack = () => { capture(); wz.step = Math.max(0, wz.step - 1); CC.refresh(); window.scrollTo(0, 0); };
  CC.actions.wizGo = (el) => { wz.step = +el.dataset.step; CC.refresh(); window.scrollTo(0, 0); };
  CC.forms.wizNext = () => {
    if (wz.step < STEPS.length - 1) {
      capture(); const v = validate();
      if (v) { const e = document.getElementById('wizerr'); e.textContent = CC.t(v[1]); e.classList.remove('hide'); const t = document.getElementById('f-' + v[0]) || document.getElementById(v[0]); const inp = t && (t.querySelector('input,select') || t); inp && inp.focus && inp.focus(); return; }
      wz.step++; CC.refresh(); window.scrollTo(0, 0); return;
    }
    const S = CC.S(); S.assessment = Object.assign({}, wz.d, { completedAt: Date.now() }); S.assessment.recipient.age = S.assessment.recipient.age === '' ? '' : +S.assessment.recipient.age; CC.save(); wz = null; CC.toast('Assessment saved. Here are your matches.'); CC.go('/matches');
  };

  /* ---------- Matches ---------- */
  let minScore = 0;
  function matchList() {
    const a = CC.S().assessment, all = CC.rank(a), list = all.filter((x) => x.m.total >= minScore);
    return `<p class="muted small mb-16" role="status" aria-live="polite">${list.length} of ${all.length} caregivers shown</p>` + (list.length ? `<div class="grid g2">${list.map((x, i) => CC.cgCard(x.cg, x.m, { top: i === 0 && !x.m.review && x.m.total >= 70 && minScore === 0 })).join('')}</div>` : CC.empty('sliders-horizontal', 'No caregivers reach that score', 'Lower the minimum score, or edit your assessment to widen the schedule or budget.', '<button class="btn secondary" data-action="resetMin">Show all</button>'));
  }
  CC.route('/matches', { title: 'Your matches', roles: ['seeker'], nav: '/matches', render() {
    const a = CC.S().assessment;
    if (!a) return CC.pageHead('Your matches') + CC.empty('sparkles', 'No matches yet', 'Answer a few questions about the care needed and we will rank caregivers with a score you can inspect.', '<a class="btn primary" href="#/assessment">Start the assessment</a>');
    return CC.pageHead(`Matches for ${a.recipient.name}`, 'Caregivers ranked by Care Compatibility Score. Open “Why” on any card to see how the score was built.', `<a class="btn secondary" href="#/assessment?edit=1">${I('pencil')} Edit assessment</a>`) +
      `<div class="card tint mb-24"><div class="row wrap between"><div class="tag-list">${[CC.category(a.category).name, a.needs.length + ' care needs', CC.daysLabel(a.days) + ', ' + a.shifts.map(CC.shiftLabel).join('/').toLowerCase(), a.area ? CC.areaLabel(a.area) : 'Any area', a.budgetMax ? 'Up to ' + CC.money(a.budgetMax) : 'No budget limit'].map((t) => `<span class="tag" style="background:#fff">${esc(t)}</span>`).join('')}</div>
        <label class="row gap-8 small strong" for="minscore">Minimum score <select id="minscore" class="select" style="width:auto;min-height:38px" data-change="minScore">${CC.options([[0, 'All'], [50, '50+'], [65, '65+'], [80, '80+']], minScore)}</select></label></div></div><div id="matchlist">${matchList()}</div>`;
  } });
  CC.changes.minScore = (el) => { minScore = +el.value; const r = document.getElementById('matchlist'); r.innerHTML = matchList(); CC.icons(); CC.translate(r); };
  CC.actions.resetMin = () => { minScore = 0; CC.refresh(); };

  /* ---------- Compare ---------- */
  CC.route('/compare', { title: 'Compare caregivers', roles: ['seeker'], nav: '/explore', render() {
    const S = CC.S(), a = S.assessment, ids = S.compare.filter((id) => CC.cg(id)), list = ids.map((id) => CC.cg(id));
    if (list.length < 2) return CC.pageHead('Compare caregivers') + CC.empty('git-compare', 'Choose at least two caregivers', 'Use the Compare button on a caregiver card. You can compare up to three side by side.', '<a class="btn primary" href="#/' + (a ? 'matches' : 'explore') + '">Choose caregivers</a>');
    const ms = list.map((c) => (a ? CC.score(c, a) : null)), hrs = a ? a.hours : 4, dpw = a ? a.days.length : 5;
    const best = (vals, dir) => { const t = dir === 'min' ? Math.min(...vals) : Math.max(...vals); return vals.map((v) => v === t && vals.filter((x) => x === t).length < vals.length); };
    const rowv = (label, cells, bestArr) => `<tr><th scope="row">${label}</th>${cells.map((c, i) => `<td class="${bestArr && bestArr[i] ? 'best' : ''}">${c}</td>`).join('')}</tr>`;
    const need = (c) => a ? `<div class="col gap-4">${a.needs.map((n) => `<span class="row gap-4 small">${c.skills.includes(n) ? I('check', 'sm') : I('x', 'sm')}<span style="${c.skills.includes(n) ? '' : 'color:var(--ink-2)'}">${esc(D.need(n))}</span></span>`).join('')}</div>` : `<div class="tag-list">${c.skills.map((n) => `<span class="tag">${esc(D.need(n))}</span>`).join('')}</div>`;
    return CC.pageHead('Compare caregivers', 'The best value in each row is highlighted. Scores use your assessment' + (a ? ` for ${esc(a.recipient.name)}.` : '. Take the assessment to add scores.'), `<a class="btn secondary" href="#/${a ? 'matches' : 'explore'}">${I('plus')} Add another</a>`) +
      `<div class="compare-wrap"><table class="compare"><thead><tr><th></th>${list.map((c) => `<th scope="col"><div class="row">${CC.avatar(c.name, c.tone)}<div><b>${esc(c.name)}</b><div class="muted xs">${esc(CC.category(c.categories[0]).name)}</div></div></div><div class="row mt-8"><a class="btn primary sm" href="#/book/${c.id}">Book</a><button class="btn ghost sm" data-action="toggleCompare" data-id="${c.id}">Remove</button></div></th>`).join('')}</tr></thead><tbody>
        ${a ? rowv('Compatibility score', ms.map((m) => `<div class="row">${CC.ring(m.factors, m.total, { size: 72, stroke: 8, label: '' })}<span class="badge ${m.band.cls}">${m.band.label}</span></div>`), best(ms.map((m) => m.total), 'max')) : ''}
        ${a ? rowv('Why it fits', ms.map((m) => `<div class="col gap-4">${m.strengths.slice(0, 3).map((f) => `<span class="reason">${I('circle-check', 'sm')}<span>${esc(f.label)}</span></span>`).join('')}${m.gaps.slice(0, 2).map((f) => `<span class="reason gap">${I('circle-alert', 'sm')}<span>${esc(f.label)}</span></span>`).join('')}</div>`)) : ''}
        ${rowv('Verification', list.map((c) => CC.verifyBadge(c)))}
        ${rowv('Rating', list.map((c) => CC.stars(c.rating, c.reviews)), best(list.map((c) => c.rating), 'max'))}
        ${rowv('Rate per hour', list.map((c) => CC.money(c.rate)), best(list.map((c) => c.rate), 'min'))}
        ${rowv('Est. weekly cost', list.map((c) => CC.money(c.rate * hrs * dpw)), best(list.map((c) => c.rate), 'min'))}
        ${rowv('Experience', list.map((c) => c.exp + ' years'), best(list.map((c) => c.exp), 'max'))}
        ${rowv(a ? 'Your care needs' : 'Care skills', list.map(need))}
        ${rowv('Languages', list.map((c) => esc(c.languages.join(', '))))}
        ${rowv('Areas served', list.map((c) => esc(c.areas.map(CC.areaLabel).join(', '))))}
        ${rowv('Care style', list.map((c) => esc(c.passport.style)))}
        ${rowv('Communication', list.map((c) => esc(c.passport.communication)))}
        ${rowv('Boundaries', list.map((c) => `<ul style="margin:0;padding-left:16px">${c.passport.boundaries.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`))}
        ${rowv('Certificates', list.map((c) => c.passport.certs.length ? c.passport.certs.map((x) => esc(x[0])).join('<br>') : '<span class="muted">None listed yet</span>'))}
        ${rowv('Passport', list.map((c) => `<a href="#/caregiver/${c.id}">Open passport</a>`))}
      </tbody></table></div>${a ? `<p class="xs muted mt-16">Weekly cost estimate: hourly rate × ${hrs} hours × ${dpw} days from your assessment.</p>` : ''}`;
  } });
})();
