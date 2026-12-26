(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  const SAMPLE = { category: 'elderly', needs: ['mobility', 'medication', 'dementia', 'meals', 'night'], days: ['mon', 'tue', 'wed', 'thu', 'fri'], shifts: ['morning'], languages: ['Indonesian'], budgetMax: 80000, area: 'tebet' };

  CC.legend = (m) => `<div class="legend">${m.factors.map((f, i) => `<div class="item"><span class="sw" style="background:${CC.FACTOR_COLORS[i]}"></span><div><b>${esc(CC.t(f.label))}</b><div class="muted small">${esc(CC.t(f.text))}</div></div><b>${f.points}<span class="muted xs" style="font-weight:500">/${f.weight}</span></b></div>`).join('')}</div>`;

  CC.route('/', { title: 'Care that fits the person', layout: 'landing', render() {
    const S = CC.S(), cg = CC.cg('cg-02'), m = CC.score(cg, SAMPLE);
    return `<div id="top"></div>
    <section class="hero"><div class="hero-in">
      <div>
        <p class="hero-kicker">${CC.language() === 'id' ? 'PENDAMPINGAN YANG LEBIH PERSONAL' : 'CARE THAT FEELS PERSONAL'}</p>
        <h1>Care that fits the person, not just the shift.</h1>
        <p class="lead">CareConnect shows families exactly why a caregiver fits, then keeps everyone aligned with shared care plans, daily reports and handovers.</p>
        <div class="row wrap"><a class="btn primary lg" href="#/assessment" data-action="startSeeker">${I('search')} Find care for someone</a><a class="btn secondary lg" href="#/journey">${I('route')} Judge walkthrough</a></div>
        <div class="hero-path" aria-label="Care journey"><span>${I('clipboard-check', 'sm')} Assess</span><i>→</i><span>${I('user-check', 'sm')} Match</span><i>→</i><span>${I('heart-handshake', 'sm')} Care</span></div>
      </div>
      <div class="hero-visual"><img class="hero-photo" src="https://images.unsplash.com/photo-1765896387398-1e1ae8d2eb85?auto=format&amp;fit=crop&amp;w=1200&amp;q=82" alt="${CC.language() === 'id' ? 'Pendamping berbagi momen hangat bersama lansia' : 'Caregiver sharing a warm moment with an older adult'}" fetchpriority="high" decoding="async">
        <div class="hero-card" aria-label="${CC.language() === 'id' ? 'Contoh kecocokan pendamping' : 'Example caregiver match'}">
          <div class="hero-card-profile"><div class="row">${CC.avatar(cg.name, cg.tone)}<div><h3>${esc(cg.name)}</h3><p class="muted small">${esc(CC.category('elderly').name)} · ${esc(CC.areaLabel('tebet'))}</p></div></div><span class="hero-match"><b>${m.total}</b><small>${CC.language() === 'id' ? 'kecocokan' : 'match'}</small></span></div>
          <div class="hero-card-foot">${I('badge-check', 'sm')}<span>${CC.language() === 'id' ? 'Profil dan pemeriksaan dapat ditinjau' : 'Profile and checks you can review'}</span></div>
        </div>
      </div>
    </div></section>

    <section class="care-gallery" aria-label="${CC.t('Moments of care')}">
      <div class="care-gallery-in">
        <div class="care-gallery-head"><div><span class="eyebrow">CARE, IN EVERYDAY MOMENTS</span><h2>Good care starts with being there.</h2></div><p>Small moments of support help people feel safer, more connected and more at home.</p></div>
        <div class="care-gallery-grid">
          <figure class="care-photo care-photo-main"><img src="https://images.unsplash.com/photo-1765896387398-1e1ae8d2eb85?auto=format&amp;fit=crop&amp;w=1200&amp;q=82" alt="Caregiver listening closely to an older adult at home" loading="lazy" decoding="async"><figcaption><span>01</span><b>Time to listen</b><small>Care begins with understanding the person.</small></figcaption></figure>
          <figure class="care-photo"><img src="https://images.unsplash.com/photo-1773227055624-07b515ba87c5?auto=format&amp;fit=crop&amp;w=900&amp;q=80" alt="Caregiver offering steady support during a walk" loading="lazy" decoding="async"><figcaption><span>02</span><b>Support to move</b><small>Everyday help that protects independence.</small></figcaption></figure>
          <figure class="care-photo"><img src="https://images.unsplash.com/photo-1762955913084-96ea3f986468?auto=format&amp;fit=crop&amp;w=900&amp;q=80" alt="Caregiver sharing a relaxed activity with older people" loading="lazy" decoding="async"><figcaption><span>03</span><b>Room to connect</b><small>Familiar routines and meaningful company.</small></figcaption></figure>
        </div>
        <p class="photo-credit">Photos: <a href="https://unsplash.com/photos/woman-in-scrubs-talking-to-senior-qW3DLnehg9w" target="_blank" rel="noreferrer">Age Cymru</a> · <a href="https://unsplash.com/photos/caregiver-assists-elderly-woman-with-walker-2obyM4zYt3Y" target="_blank" rel="noreferrer">Age Cymru</a> · <a href="https://unsplash.com/photos/caregiver-assisting-elderly-women-with-knitting-activity-D394dKgOjec" target="_blank" rel="noreferrer">Age Cymru</a> / Unsplash</p>
      </div>
    </section>

    <section class="sect alt" id="categories"><div class="sect-in">
      <div class="sect-head"><h2>What kind of care do you need?</h2><p>Choose a category and answer a few questions. It takes about two minutes.</p></div>
      <div class="grid auto" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">${S.categories.filter((c) => c.active).map((c) => `<a class="cat-card" href="#/assessment?cat=${c.id}" data-action="startSeeker"><span class="ico-badge">${I(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p></a>`).join('')}</div>
    </div></section>

    <section class="sect" id="how"><div class="sect-in">
      <div class="sect-head"><h2>From first question to ongoing care</h2><p>Each step feeds the next, so nobody has to repeat themselves.</p></div>
      <ol class="grid g4" style="list-style:none;padding:0;margin:0">
        ${[['Tell us what is needed', 'A short assessment covers the care needs, schedule, language, area and budget.', 'clipboard-check'], ['See why caregivers fit', 'Every caregiver gets a score out of 100, with the reasons spelled out.', 'sparkles'], ['Read the passport, compare', 'Open each Care Profile Passport and compare up to three caregivers side by side.', 'git-compare'], ['Book and stay in sync', 'Share a care plan, receive daily reports, keep the history and hand over smoothly.', 'calendar-check']].map((s, i) => `<li class="card"><div class="row" style="margin-bottom:12px"><span class="step-n">${i + 1}</span>${I(s[2], 'lg')}</div><h3>${s[0]}</h3><p class="muted small mt-8">${s[1]}</p></li>`).join('')}
      </ol>
    </div></section>

    <section class="sect beige" id="features"><div class="sect-in">
      <div class="sect-head"><h2>Three ideas that make this different</h2></div>
      <div class="feature"><div><h3>Care Compatibility Score</h3><p>Not a star rating. A score out of 100 built from the family’s own answers, with every point explained, so a lower score still tells you something useful.</p>
        <ul><li>${I('check')}Six factors with published weights</li><li>${I('check')}Plain-language reasons and gaps for each caregiver</li><li>${I('check')}Feedback from families checks whether the score was right</li></ul><div class="mt-24"><a class="btn primary" href="#/assessment" data-action="startSeeker">Try the assessment</a></div></div>
        <div class="card">${CC.legend(m)}</div></div>
      <div class="feature flip"><div><h3>Care Profile Passport</h3><p>One structured profile that travels with the caregiver: how they work, how they communicate, what they will not do, and which checks are verified.</p>
        <ul><li>${I('check')}Care style and communication preferences</li><li>${I('check')}Boundaries stated up front</li><li>${I('check')}Verification status for identity, background, certificates and references</li></ul><div class="mt-24"><a class="btn secondary" href="#/caregiver/cg-02">Open a sample passport</a></div></div>
        <div class="card"><div class="row">${CC.avatar(cg.name, cg.tone)}<div><b>${esc(cg.name)}</b><div class="muted small">Care Profile Passport</div></div><span class="grow"></span>${CC.verifyBadge(cg)}</div><hr class="divider"><dl class="kv"><dt>Care style</dt><dd>${esc(cg.passport.style)}</dd><dt>Communication</dt><dd>${esc(cg.passport.communication)}</dd><dt>Boundaries</dt><dd>${esc(cg.passport.boundaries[0])}</dd><dt>Certificates</dt><dd>${esc(cg.passport.certs[0][0])}, ${cg.passport.certs[0][2]}</dd></dl></div></div>
      <div class="feature"><div><h3>Care Continuity System</h3><p>Good care survives a change of caregiver. The plan, the daily reports, the history and the handover notes live in one record the family controls.</p>
        <ul><li>${I('check')}Care Plan the family writes and updates</li><li>${I('check')}Daily Care Report from the caregiver</li><li>${I('check')}Searchable Care History with mood trends</li><li>${I('check')}Handover Notes drafted from that history</li></ul></div>
        <div class="loop">${[['Care Plan', 'clipboard-list', 'plan', 'Routines, medication reminders, safety notes'], ['Daily Care Report', 'notebook-pen', 'reports', 'Mood, meals, tasks, incidents'], ['Care History', 'history', 'history', 'Timeline and mood trend'], ['Handover Notes', 'arrow-left-right', 'handover', 'What works, what to avoid']].map((x) => `<a class="card" style="text-decoration:none" href="#/care?tab=${x[2]}">${I(x[1], 'lg')}<h4 class="mt-8">${x[0]}</h4><p class="muted small">${x[3]}</p></a>`).join('')}</div></div>
    </div></section>

    <section class="sect" id="support"><div class="sect-in"><div class="grid g4">${[['users', 'Family Care Circle', 'Invite relatives and choose who sees reports or edits the plan.'], ['search', 'Search and filter', 'Find by skill, area, language, rate, rating and availability.'], ['message-square-heart', 'Feedback loop', 'Ratings and “was the score right?” improve future matches.'], ['shield-check', 'Trust and safety', 'Verification levels, safety checklist and a way to report concerns.']].map((x) => `<div class="card flat"><span class="ico-badge">${I(x[0])}</span><h3 class="mt-8">${x[1]}</h3><p class="muted small mt-8">${x[2]}</p></div>`).join('')}</div></div></section>

    <section class="sect alt" id="trust"><div class="sect-in"><div class="feature" style="margin:0"><div><h2>Trust is shown, not claimed</h2><p class="mt-16 muted">Each caregiver shows four separate checks. A caregiver whose checks are still in review is labelled that way and is never presented as verified.</p><div class="mt-24"><a class="btn secondary" href="#/safety">${I('shield-check')} Read how trust and safety works</a></div></div>
      <div class="card"><ul class="list">${[['id-card', 'Identity', 'Government ID checked against the profile'], ['file-search', 'Background', 'Police clearance letter reviewed'], ['award', 'Certificates', 'Training certificates confirmed with the issuer'], ['messages-square', 'References', 'Past families contacted']].map((x) => `<li><span class="ico-badge">${I(x[0])}</span><div><b>${x[1]}</b><div class="muted small">${x[2]}</div></div></li>`).join('')}</ul></div></div>
      <div class="notice warn mt-24">${I('triangle-alert')}<span>This website is a competition prototype. Verification, booking and messaging are simulated and do not involve real caregivers, payments or personal data.</span></div></div></section>

    <section class="sect" id="demo"><div class="sect-in">
      <div class="sect-head"><h2>Try the demo as any role</h2><p>No login. Pick a role and the whole app follows: navigation, dashboards and data.</p></div>
      <div class="grid g3">${[['seeker', 'Care Seeker', 'Dewi is arranging care for her father. Explore caregivers, take the assessment, book and follow the care.', 'heart-handshake'], ['caregiver', 'Caregiver', 'Ratna manages requests, her schedule, care plans and daily reports.', 'hand-heart'], ['admin', 'Administrator', 'Verify caregivers, manage bookings and resolve complaints and feedback.', 'layout-dashboard']].map((r) => `<button class="role-card" data-action="demoRole" data-role="${r[0]}"><span class="ico-badge">${I(r[3])}</span><h3>${r[1]}</h3><p class="muted small">${r[2]}</p><span class="btn ghost sm" style="align-self:flex-start;padding-left:0">Open as ${r[1]}</span></button>`).join('')}</div>
      <div class="card mt-32"><h3>Suggested five-minute walkthrough</h3><ol class="mt-16" style="margin:0;padding-left:20px;display:grid;gap:8px">
        <li>Take the <a href="#/assessment" data-action="startSeeker">care needs assessment</a> and review your ranked matches and scores.</li>
        <li>Open a Care Profile Passport, add two or three caregivers to compare, then request a booking.</li>
        <li>Switch to the Caregiver role from the menu, accept the request, and fill in a Daily Care Report.</li>
        <li>Switch back to Care Seeker to edit the Care Plan, read the Care History and write Handover Notes.</li>
        <li>Send feedback, then open the Administrator role to see it appear in moderation.</li></ol></div>
    </div></section>

    <footer class="footer"><div class="footer-in"><div><div class="logo" style="color:#fff"><span class="brand-mark" aria-hidden="true"><img src="assets/mark.svg" alt="" width="38" height="38"></span>CareConnect</div><p class="mt-16" style="max-width:46ch;color:#D7DDD9">A frontend prototype for the Social Care and Well-being theme. All people, caregivers and organisations shown are fictional, and data stays in your browser.</p></div>
      <div class="col gap-8"><b>Explore</b><a href="#/explore">Find caregivers</a><a href="#/assessment">Care assessment</a><a href="#/safety">Trust and safety</a></div>
      <div class="col gap-8"><b>Demo</b><a href="#/dashboard">Open the app</a><a href="#/" data-action="resetDemo">Reset demo data</a></div></div></footer>`;
  } });

  CC.actions.demoRole = (el) => CC.actAs(el.dataset.role, null, '/dashboard');
})();
