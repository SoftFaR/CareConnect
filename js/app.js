/* Router + shell. Hash routing keeps the prototype deployable on GitHub Pages or Vercel with no server rules. */
(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  CC.routes = []; CC.actions = {}; CC.forms = {}; CC.changes = {}; CC.inputs = {};
  CC.ROLE = { seeker: 'Care Seeker', caregiver: 'Caregiver', admin: 'Administrator' };

  CC.route = (pattern, def) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:([a-z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
    CC.routes.push(Object.assign({ re, keys, pattern }, def));
  };
  CC.parse = () => {
    const h = location.hash.slice(1) || '/'; const i = h.indexOf('?');
    const path = i < 0 ? h : h.slice(0, i), q = {};
    new URLSearchParams(i < 0 ? '' : h.slice(i + 1)).forEach((v, k) => (q[k] = v));
    return { path, q };
  };
  CC.href = (path, q) => { const p = new URLSearchParams(); Object.entries(q || {}).forEach(([k, v]) => v !== '' && v != null && p.set(k, v)); const s = p.toString(); return '#' + path + (s ? '?' + s : ''); };
  CC.go = (path, q) => { const h = CC.href(path, q); if (h === location.hash || (path === '/' && !location.hash)) CC.render(); else location.hash = h.slice(1); };

  const NAV = {
    seeker: [['/dashboard', 'Home', 'house'], ['/explore', 'Find care', 'search'], ['/matches', 'My matches', 'sparkles'], ['/bookings', 'Bookings', 'calendar-check'], ['/care', 'Care', 'clipboard-list'], ['/circle', 'Family circle', 'users'], ['/feedback', 'Feedback', 'message-square-heart'], ['/safety', 'Trust and safety', 'shield-check']],
    caregiver: [['/dashboard', 'Home', 'house'], ['/bookings', 'Requests', 'inbox'], ['/schedule', 'Schedule', 'calendar-days'], ['/care', 'Care', 'clipboard-list'], ['/profile', 'My profile', 'id-card'], ['/safety', 'Trust and safety', 'shield-check']],
    admin: [['/dashboard', 'Dashboard', 'layout-dashboard'], ['/admin/users', 'Users', 'users'], ['/admin/caregivers', 'Caregivers', 'user-check'], ['/bookings', 'Bookings', 'calendar-check'], ['/admin/moderation', 'Complaints and feedback', 'flag'], ['/admin/categories', 'Categories', 'tags']]
  };
  const BOTTOM = {
    seeker: [['/dashboard', 'Home', 'house'], ['/explore', 'Find', 'search'], ['/bookings', 'Bookings', 'calendar-check'], ['/care', 'Care', 'clipboard-list'], ['more', 'More', 'ellipsis']],
    caregiver: [['/dashboard', 'Home', 'house'], ['/bookings', 'Requests', 'inbox'], ['/schedule', 'Schedule', 'calendar-days'], ['/care', 'Care', 'clipboard-list'], ['/profile', 'Profile', 'id-card']],
    admin: [['/dashboard', 'Home', 'layout-dashboard'], ['/admin/users', 'Users', 'users'], ['/admin/caregivers', 'Caregivers', 'user-check'], ['/bookings', 'Bookings', 'calendar-check'], ['more', 'More', 'ellipsis']]
  };
  Object.values(NAV).forEach(items => items.push(['/journey', 'Judge walkthrough', 'route']));
  NAV.admin.push(['/admin/audit', 'Activity log', 'history']);
  CC.NAV = NAV;

  CC.whoAmI = () => {
    const S = CC.S();
    if (S.role === 'caregiver') { const c = CC.cg(S.caregiverId); return { name: c.name, tone: c.tone }; }
    if (S.role === 'admin') return { name: 'Care Team Admin', tone: 2 };
    return { name: S.seeker.name, tone: 1 };
  };
  CC.setRole = (role, cgId) => {
    const S = CC.S(), id = role === 'caregiver' ? (cgId || S.caregiverId) : role === 'seeker' ? S.seeker.id : null;
    if (!CC.ROLE[role] || (id && S.suspended[id])) { CC.toast('This account is suspended.', 'err'); return false; }
    S.role = role; if (cgId) S.caregiverId = cgId; CC.save(); return true;
  };
  CC.actAs = (role, cgId, path) => { if (!CC.setRole(role, cgId)) return; CC.toast('Now viewing as ' + CC.ROLE[role] + (role === 'caregiver' ? ': ' + CC.cg(CC.S().caregiverId).name : '')); CC.go(path || '/dashboard'); };

  function navActive(href, path, def) { const t = def && def.nav ? def.nav : path; return href === '/dashboard' ? t === '/dashboard' : t === href || t.startsWith(href + '/'); }

  function header(def) {
    const S = CC.S(), me = CC.whoAmI(), landing = def.layout === 'landing';
    const roleItems = ['seeker', 'caregiver', 'admin'].map((r) => {
      const n = r === 'seeker' ? S.seeker.name : r === 'admin' ? 'Care Team Admin' : CC.cg(S.caregiverId).name;
      return `<button type="button" class="pop-item" role="menuitemradio" aria-checked="${S.role === r}" data-action="switchRole" data-role="${r}">${CC.avatar(n, r === 'seeker' ? 1 : r === 'admin' ? 2 : 3, 'sm')}<span><b>${CC.ROLE[r]}</b><small>${esc(n)}</small></span></button>`;
    }).join('');
    return `<header class="header ${landing ? 'header-landing' : ''}"><div class="header-inner">
      <a class="logo" href="#/" aria-label="CareConnect home"><span class="brand-mark" aria-hidden="true"><img src="assets/mark.svg" alt="" width="38" height="38"></span><span>CareConnect</span></a>
      ${landing ? `<nav class="topnav" aria-label="Sections"><a href="#/" data-action="scrollTo" data-target="how">How it works</a><a href="#/" data-action="scrollTo" data-target="features">Features</a><a href="#/" data-action="scrollTo" data-target="trust">Trust</a><a href="#/" data-action="scrollTo" data-target="demo">Try the demo</a></nav>` : ''}
      <span class="spacer"></span>
      ${landing ? `<a class="btn secondary sm header-open" href="#/dashboard">Open app</a><a class="btn primary sm header-find" href="#/assessment" data-action="startSeeker">Find care</a>` : ''}
      <button type="button" class="language-toggle" data-action="toggleLanguage" aria-label="Switch language">${CC.language() === 'id' ? 'EN' : 'ID'}<span>${CC.language() === 'id' ? 'English' : 'Bahasa'}</span></button>
      <div class="header-account">
        <button type="button" class="btn secondary sm account-trigger" data-action="menu" aria-haspopup="true" aria-expanded="false" aria-label="Demo role menu">${CC.avatar(me.name, me.tone, 'sm')}<span class="account-copy"><span class="xs muted account-role">${CC.ROLE[S.role]}</span>${esc(S.role === 'admin' ? 'Admin' : me.name.split(' ')[0])}</span>${I('chevron-down', 'sm')}</button>
        <div class="popover hide" id="menu" role="menu">
          <p class="xs muted" style="padding:6px 10px 2px;font-weight:700">Demo role (no login needed)</p>${roleItems}
          <div class="field" style="padding:6px 10px"><label class="xs muted" for="actas" style="font-weight:700">Caregiver identity for the demo</label><select class="select" id="actas" data-change="actAsSelect">${CC.options(CC.data.caregivers.map((c) => [c.id, c.name]), S.caregiverId)}</select></div>
          ${landing ? `<a class="pop-item account-open" href="#/dashboard">${I('layout-dashboard')}<span><b>Open app</b></span></a>` : ''}
          <a class="pop-item" href="#/journey">${I('route')}<span><b>Judge walkthrough</b><small>Explore the guided demo</small></span></a>
          <div class="divider" style="margin:6px 0"></div>
          <button type="button" class="pop-item" data-action="exportState">${I('download')}<span><b>Export demo backup</b><small>Download this browser’s records</small></span></button>
          <button type="button" class="pop-item" data-action="resetDemo">${I('rotate-ccw')}<span><b>Reset demo data</b><small>Restore the starting dataset</small></span></button>
        </div></div>
    </div></header>`;
  }

  function sidebar(def, path) {
    const S = CC.S(), me = CC.whoAmI();
    return `<aside class="side" aria-label="Main navigation"><div class="who"><div class="row">${CC.avatar(me.name, me.tone)}<div style="min-width:0"><b style="display:block;line-height:1.2">${esc(me.name)}</b><span class="xs muted">${CC.ROLE[S.role]}</span></div></div></div>
      ${NAV[S.role].map(([h, l, ic]) => `<a class="nav" href="#${h}" title="${esc(l)}" ${navActive(h, path, def) ? 'aria-current="page"' : ''}>${I(ic)}<span>${esc(l)}</span></a>`).join('')}
      <div class="demo-note">${I('flask-conical', 'sm')} Prototype. Data stays in this browser only.</div></aside>`;
  }
  function bottomNav(def, path) {
    const S = CC.S();
    return `<nav class="bottom" aria-label="Quick navigation">${BOTTOM[S.role].map(([h, l, ic]) => h === 'more' ? `<button type="button" data-action="more">${I(ic)}<span>${l}</span></button>` : `<a href="#${h}" ${navActive(h, path, def) ? 'aria-current="page"' : ''}>${I(ic)}<span>${l}</span></a>`).join('')}</nav>`;
  }
  function landingBottom() {
    return `<nav class="bottom" aria-label="Quick navigation"><button type="button" data-action="scrollTo" data-target="top">${I('house')}<span>Top</span></button><button type="button" data-action="scrollTo" data-target="how">${I('route')}<span>How</span></button><button type="button" data-action="scrollTo" data-target="features">${I('sparkles')}<span>Features</span></button><button type="button" data-action="scrollTo" data-target="demo">${I('play')}<span>Demo</span></button><a href="#/assessment" data-action="startSeeker">${I('search')}<span>Find care</span></a></nav>`;
  }

  CC.guard = (roles) => {
    const S = CC.S(), id = S.role === 'caregiver' ? S.caregiverId : S.role === 'seeker' ? S.seeker.id : null;
    if (id && S.suspended[id]) return CC.empty('lock-keyhole', 'Account suspended', 'Switch to another demo role using the header menu.');
    if (!roles || roles.includes(S.role)) return null;
    const r = roles[0];
    return `<div class="empty card">${'<span class="ico-badge">' + I('lock-keyhole') + '</span>'}<h3>This page is for the ${CC.ROLE[r]} role</h3><p>You are viewing as ${CC.ROLE[S.role]}. Switch roles to continue. No login is needed in this demo.</p><button class="btn primary" data-action="switchRole" data-role="${r}" data-stay="1">Switch to ${CC.ROLE[r]}</button></div>`;
  };

  let lastPath = null, lastMotionRoute = null;
  const navReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let navProgress = 0, navFrame = 0, navStamp = 0;
  function paintHeader(progress) {
    const header = document.querySelector('.header'); if (!header) return;
    const p = progress * progress * (3 - 2 * progress);
    const viewport = document.documentElement.clientWidth;
    const compactWidth = Math.min(1200, Math.max(0, viewport - (viewport <= 767 ? 20 : 48)));
    header.style.setProperty('--nav-progress', String(p));
    header.style.setProperty('--nav-shrink', (Math.max(0, viewport - compactWidth) * p) + 'px');
    header.classList.toggle('is-scrolled', p > 0.001);
  }
  function navTarget() {
    return navReducedMotion.matches ? 0 : Math.max(0, Math.min(1, window.scrollY / 160));
  }
  function animateHeader(time) {
    navFrame = 0;
    const elapsed = navStamp ? Math.min(48, time - navStamp) : 16;
    navStamp = time;
    const target = navTarget();
    navProgress += (target - navProgress) * (1 - Math.pow(0.72, elapsed / 16));
    if (Math.abs(target - navProgress) < 0.001 || navReducedMotion.matches) navProgress = target;
    paintHeader(navProgress);
    if (navProgress !== target) navFrame = window.requestAnimationFrame(animateHeader);
    else navStamp = 0;
  }
  function syncHeaderScroll() {
    if (navReducedMotion.matches) {
      if (navFrame) window.cancelAnimationFrame(navFrame);
      navFrame = 0; navStamp = 0; navProgress = 0; paintHeader(0); return;
    }
    paintHeader(navProgress);
    if (!navFrame && navProgress !== navTarget()) navFrame = window.requestAnimationFrame(animateHeader);
  }
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  window.addEventListener('resize', syncHeaderScroll, { passive: true });
  navReducedMotion.addEventListener('change', syncHeaderScroll);
  CC.render = () => {
    const motionRoute = location.hash || '#/';
    CC._motionEntering = motionRoute !== lastMotionRoute;
    lastMotionRoute = motionRoute;
    const { path, q } = CC.parse();
    CC.destroyCharts();
    let def = null, params = {};
    for (const r of CC.routes) {
      const m = path.match(r.re); if (!m) continue;
      try { r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); def = r; } catch (_) { params = {}; }
      break;
    }
    if (!def) def = { title: 'Page not found', layout: 'app', render: () => CC.empty('compass', 'We could not find that page', 'The link may be old. Go back to your dashboard to continue.', '<a class="btn primary" href="#/dashboard">Go to dashboard</a>') };
    const landing = def.layout === 'landing';
    let body;
    try { body = CC.guard(def.roles) || def.render(params, q); } catch (e) { console.error(e); body = CC.empty('triangle-alert', 'Something went wrong on this page', 'Reload the page. If it continues, use Reset demo data in the role menu.'); }
    const app = document.getElementById('app');
    app.innerHTML = `${landing ? `<div class="demo-banner">${CC.t('Competition prototype for Social Care and Well-being. Caregivers, families and data shown here are fictional.')}</div>` : ''}${header(def)}
      ${CC._storageError || CC._externalChange ? `<div class="notice warn" role="alert">${CC._externalChange ? 'Another tab changed the data. Reload before saving.' : 'Changes could not be saved.'} <button class="btn secondary sm" data-action="exportState">Export backup</button> ${CC._externalChange ? '<button class="btn secondary sm" data-action="reloadData">Reload</button>' : ''}</div>` : ''}
      ${CC.S().journeyActive && path !== '/journey' ? `<div class="journey-bar no-print"><a href="#/journey">Judge walkthrough</a><span>Step ${CC.S().journeyStep + 1} of ${CC.journeyCount || 7}</span><button class="btn secondary sm" data-action="journeyNext">Next step</button><button class="btn ghost sm" data-action="journeyStop">Exit guide</button></div>` : ''}
      <div class="layout ${landing ? 'noside' : ''}">${landing ? '' : sidebar(def, path)}<main id="main" tabindex="-1">${body}</main></div>${landing ? landingBottom() : bottomNav(def, path)}${CC.compareBar && !landing ? CC.compareBar(path) : ''}`;
    if (CC._motionEntering) document.getElementById('main')?.classList.add('motion-enter');
    syncHeaderScroll();
    document.title = (def.title ? CC.t(def.title) + ' · ' : '') + 'CareConnect';
    const description = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (description) description.content = CC.t('CareConnect matches families with caregivers using a transparent Care Compatibility Score, a Care Profile Passport, and a continuity system for plans, daily reports, history and handovers. Competition prototype.');
    if (ogTitle) ogTitle.content = CC.t('CareConnect — Care that fits the person');
    if (ogDescription) ogDescription.content = CC.t('Transparent caregiver matching and continuity of care for families. A frontend prototype for the Social Care & Well-being theme.');
    CC.icons();
    if (def.after) { try { def.after(params, q); } catch (e) { console.error(e); } }
    CC.translate(document.body);
    const lang = CC.language();
    const toggle = document.querySelector('[data-action="toggleLanguage"]');
    if (toggle) { toggle.innerHTML = `${lang === 'id' ? 'EN' : 'ID'}<span>${lang === 'id' ? 'English' : 'Bahasa'}</span>`; toggle.setAttribute('aria-label', CC.t(lang === 'id' ? 'Switch to English' : 'Switch to Indonesian')); }
    if (lastPath !== path) { window.scrollTo({ top: 0, behavior: 'instant' }); lastPath = path; if (CC._focusMain) document.getElementById('main').focus({ preventScroll: true }); }
    CC._focusMain = true;
  };
  CC.refresh = () => { const y = window.scrollY, f = lastPath; CC.render(); window.scrollTo({ top: y, behavior: 'instant' }); lastPath = f; };

  /* ---- Event delegation ---- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('.skip')) {
      e.preventDefault();
      const main = document.getElementById('main');
      if (main) { main.focus({ preventScroll: true }); main.scrollIntoView({ block: 'start' }); }
      return;
    }
    
    const menu = document.getElementById('menu');
    if (menu && !menu.classList.contains('hide') && !e.target.closest('#menu') && !e.target.closest('[data-action="menu"]')) { menu.classList.add('hide'); const b = document.querySelector('[data-action="menu"]'); b && b.setAttribute('aria-expanded', 'false'); }
    const el = e.target.closest('[data-action]'); if (!el) return;
    const fn = CC.actions[el.dataset.action]; if (!fn) return;
    if (el.tagName === 'BUTTON' && !el.type) el.type = 'button';
    const r = fn(el, e); if (r === false) e.preventDefault();
  });
  document.addEventListener('submit', async (e) => {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    const fn = CC.forms[f.dataset.form]; if (!fn) return;
    CC._submittingForm = f;
    try { await fn(f, CC.formData(f), e); } finally { if (CC._submittingForm === f) CC._submittingForm = null; }
  });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CC.changes[el.dataset.change]) CC.changes[el.dataset.change](el, e); });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && CC.inputs[el.dataset.input]) CC.inputs[el.dataset.input](el, e); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const m = document.getElementById('menu'); if (m && !m.classList.contains('hide')) { m.classList.add('hide'); const b = document.querySelector('[data-action="menu"]'); b && (b.setAttribute('aria-expanded', 'false'), b.focus()); } } });
  window.addEventListener('hashchange', () => CC.render());

  CC.actions.menu = (el) => { const m = document.getElementById('menu'); const open = m.classList.toggle('hide') === false; el.setAttribute('aria-expanded', String(open)); };
  CC.actions.switchRole = (el) => { CC.actAs(el.dataset.role, null, el.dataset.stay ? CC.parse().path + location.hash.slice(1).replace(/^[^?]*/, '') : '/dashboard'); };
  CC.changes.actAsSelect = (el) => { const S = CC.S(); if (S.suspended[el.value]) { el.value = S.caregiverId; CC.toast('This account is suspended.', 'err'); return; } S.caregiverId = el.value; CC.save(); if (S.role === 'caregiver') CC.go('/dashboard'); else { CC.toast('Caregiver identity set to ' + CC.cg(el.value).name); CC.refresh(); const m = document.getElementById('menu'); m && m.classList.remove('hide'); } };
  CC.actions.resetDemo = async () => { const ok = await CC.confirm('Reset demo data?', 'This restores the starting dataset and clears your assessment, bookings, plans and reports.', 'Reset data', true); if (!ok) return; CC.resetData(); CC.toast('Demo data restored'); CC.go('/'); };
  CC.actions.scrollTo = (el, e) => { if (location.hash && location.hash !== '#/' && location.hash !== '') { return true; } const t = el.dataset.target === 'top' ? document.body : document.getElementById(el.dataset.target); t && t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return false; };
  CC.actions.startSeeker = () => CC.setRole('seeker');
  CC.actions.more = async () => {
    const S = CC.S(), shown = BOTTOM[S.role].map((x) => x[0]), rest = NAV[S.role].filter((x) => !shown.includes(x[0]));
    const extra = S.role === 'seeker' ? [['/assessment', 'Care needs assessment', 'clipboard-check']] : [];
    const selected = await CC.modal({ title: 'More', actions: [
      ...rest.concat(extra).map(([h, l]) => ({ label: l, value: h })),
      { label: 'Close', value: false }
    ] });
    if (selected) CC.go(selected);
  };
  CC.actions.printPage = () => window.print();
  CC.actions.exportState = () => CC.exportState();
  CC.actions.toggleLanguage = () => { CC.setLanguage(CC.language() === 'id' ? 'en' : 'id'); CC._exHash = null; CC.render(); };
})();
