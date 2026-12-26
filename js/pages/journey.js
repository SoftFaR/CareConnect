/* A guided route through the fictional competition scenario. */
(function () {
  const CC = window.CC, I = CC.icon, esc = CC.esc;
  const steps = [
    ['Assess needs', 'Capture the family’s priorities and essential skills.', 'seeker', '/assessment', 'clipboard-check'],
    ['Review matches', 'Inspect the score and the caregiver passport.', 'seeker', '/matches', 'user-check'],
    ['Review a request', 'See how a caregiver responds to a booking.', 'caregiver', '/bookings', 'calendar-check'],
    ['Read the care plan', 'Follow the routine, reminders and safety notes.', 'seeker', '/care?tab=plan&b=b-1001', 'clipboard-list'],
    ['Review daily reports', 'See how the caregiver records a visit.', 'caregiver', '/care?tab=reports&b=b-1001', 'notebook-pen'],
    ['Review continuity', 'Explore the family history and handover notes.', 'seeker', '/care?tab=handover&b=b-1001', 'arrow-left-right'],
    ['Open moderation', 'Review simulated complaints and feedback.', 'admin', '/admin/moderation', 'shield-check']
  ];
  CC.route('/journey', { title: 'Judge walkthrough', nav: '/journey', render() {
    return CC.pageHead('CareConnect walkthrough', 'Follow Dewi and Ratna through a fictional care journey. Each step opens the right demo role.') +
      `<div class="journey-intro"><div><span class="journey-kicker">Competition demo</span><h2>From first assessment to continuing care</h2><p>Use the sample records to explore the full workflow. Changes are saved in this browser.</p></div>${I('route', 'lg')}</div>
      <ol class="journey-list">${steps.map(([title, desc, role, path, icon], i) => `<li><span class="journey-num">${String(i + 1).padStart(2, '0')}</span><div class="journey-text"><h3>${esc(CC.t(title))}</h3><p>${esc(CC.t(desc))}</p><span class="badge">${esc(CC.ROLE[role])}</span></div><button class="btn secondary" data-action="journeyStep" data-i="${i}">${I(icon)} Open</button></li>`).join('')}</ol>
      <p class="muted small mt-24">The request list includes a pending sample when available. The care steps use the existing active booking for Pak Hartono.</p>`;
  } });
  CC.journeyCount = steps.length;
  function open(i) {
    const step = steps[i]; if (!step) return;
    const [, , role, target] = step;
    if (!CC.setRole(role, role === 'caregiver' ? 'cg-02' : null)) return;
    const s = CC.S();
    if (i === 1 && !s.assessment) {
      s.assessment = { category: 'elderly', recipient: { name: 'Pak Hartono', age: 78, relation: 'Parent' },
        needs: ['mobility', 'medication', 'dementia', 'meals'], essentialNeeds: ['mobility'],
        days: ['mon','tue','wed','thu','fri'], shifts: ['morning'], hours: 4,
        languages: ['Indonesian'], area: 'tebet', budgetMax: 100000, notes: '' };
      CC.toast('Sample assessment loaded for the walkthrough.');
    }
    s.journeyActive = true; s.journeyStep = i; CC.save();
    const [path, query] = target.split('?');
    const params = Object.fromEntries(new URLSearchParams(query || ''));
    CC.go(path, params);
  }
  CC.actions.journeyStep = el => open(Number(el.dataset.i));
  CC.actions.journeyNext = () => {
    const next = CC.S().journeyStep + 1;
    if (next >= steps.length) { CC.S().journeyActive = false; CC.save(); CC.go('/journey'); }
    else open(next);
  };
  CC.actions.journeyStop = () => { CC.S().journeyActive = false; CC.save(); CC.refresh(); };
})();
