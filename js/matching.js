/* Care Compatibility Score: transparent weighted scoring (weights sum to 100). */
(function () {
  const CC = window.CC;
  const D = CC.data;

  CC.WEIGHTS = [
    ['needs', 'Care needs coverage', 30],
    ['category', 'Care category', 20],
    ['schedule', 'Schedule fit', 15],
    ['location', 'Location', 15],
    ['language', 'Language', 10],
    ['budget', 'Budget fit', 10]
  ];
  const RELATED = { elderly: ['recovery', 'companion'], recovery: ['elderly'], companion: ['elderly'], child: ['special'], special: ['child'] };
  const list = (arr, max = 3) => (arr.length > max ? arr.slice(0, max).join(', ') + ' and ' + (arr.length - max) + ' more' : arr.join(', '));

  CC.score = (cg, a) => {
    const F = {};
    // 1. Needs coverage
    const needs = a.needs || [];
    if (needs.length) {
      const have = needs.filter((n) => cg.skills.includes(n)), miss = needs.filter((n) => !cg.skills.includes(n));
      F.needs = { score: have.length / needs.length, ok: !miss.length,
        text: miss.length ? `Covers ${have.length} of ${needs.length} care needs. Not listed: ${list(miss.map(D.need).map((s) => s.toLowerCase()))}.` : `Covers all ${needs.length} care needs you selected, including ${list(have.map(D.need).map((s) => s.toLowerCase()), 2)}.` };
    } else F.needs = { score: 0.6, ok: true, text: 'No specific care needs selected, so this factor is neutral.' };
    // 2. Category
    const catName = (CC.category(a.category).name || '').toLowerCase();
    if (!a.category) F.category = { score: 0.6, ok: true, text: 'No care category chosen.' };
    else if (cg.categories.includes(a.category)) F.category = { score: 1, ok: true, text: `Works in ${catName}.` };
    else if ((RELATED[a.category] || []).some((r) => cg.categories.includes(r))) F.category = { score: 0.4, ok: false, text: `Related experience, but ${catName} is not a main category.` };
    else F.category = { score: 0, ok: false, text: `Does not list ${catName}.` };
    // 3. Schedule
    const days = a.days || [], shifts = a.shifts || [];
    if (days.length && shifts.length) {
      let tot = 0, hit = 0; const missingDays = [];
      days.forEach((d) => { const av = cg.availability[d] || []; let dh = 0; shifts.forEach((s) => { tot++; if (av.includes(s)) { hit++; dh++; } }); if (!dh) missingDays.push(CC.dayLabel(d)); });
      F.schedule = { score: hit / tot, ok: hit === tot, text: hit === tot ? 'Available for every day and shift you need.' : missingDays.length ? `Not available on ${list(missingDays)}.` : 'Available on your days, but not for every shift.' };
    } else F.schedule = { score: 0.6, ok: true, text: 'No schedule chosen, so this factor is neutral.' };
    // 4. Location
    if (!a.area) F.location = { score: 0.7, ok: true, text: 'No area chosen.' };
    else if (cg.areas.includes(a.area)) F.location = { score: 1, ok: true, text: `Serves ${CC.areaLabel(a.area)}.` };
    else F.location = { score: 0.3, ok: false, text: `Does not list ${CC.areaLabel(a.area)}. Serves ${list(cg.areas.map(CC.areaLabel), 2)}.` };
    // 5. Language
    const langs = a.languages || [];
    if (!langs.length) F.language = { score: 1, ok: true, text: 'No language preference.' };
    else { const hit = langs.filter((l) => cg.languages.includes(l)); F.language = hit.length ? { score: 1, ok: true, text: `Speaks ${list(hit)}.` } : { score: cg.languages.includes('Indonesian') ? 0.35 : 0, ok: false, text: `Does not list ${list(langs)}. Speaks ${list(cg.languages)}.` }; }
    // 6. Budget
    if (!a.budgetMax) F.budget = { score: 1, ok: true, text: 'No budget limit set.' };
    else if (cg.rate <= a.budgetMax) F.budget = { score: 1, ok: true, text: `${CC.money(cg.rate)}/hour is within your budget.` };
    else if (cg.rate <= a.budgetMax * 1.15) F.budget = { score: 0.6, ok: false, text: `${CC.money(cg.rate)}/hour is slightly above your ${CC.money(a.budgetMax)} budget.` };
    else F.budget = { score: cg.rate <= a.budgetMax * 1.3 ? 0.3 : 0, ok: false, text: `${CC.money(cg.rate)}/hour is above your ${CC.money(a.budgetMax)} budget.` };

    const factors = CC.WEIGHTS.map(([key, label, weight]) => Object.assign({ key, label, weight }, F[key], { points: Math.round(weight * F[key].score * 10) / 10 }));
    const total = Math.round(factors.reduce((s, f) => s + f.weight * f.score, 0));
    // Missing a declared essential skill requires review regardless of the numeric score.
    const essential = (a.essentialNeeds || []).filter((n) => needs.includes(n) && !cg.skills.includes(n));
    const blocked = essential.length > 0 || (a.category && !cg.categories.includes(a.category)) || (days.length && shifts.length && !F.schedule.ok);
    const review = blocked || !F.location.ok || !F.language.ok;
    const band = review ? { label: 'Needs review', cls: 'warn' } : null;
    return { total, factors, review, essential, strengths: factors.filter((f) => f.ok && f.score >= 0.8 && !/No |neutral/.test(f.text)), gaps: factors.filter((f) => !f.ok),
      band: band || (total >= 80 ? { label: 'Strong match', cls: 'ok' } : total >= 65 ? { label: 'Good match', cls: 'brand' } : { label: 'Partial match', cls: 'warn' }) };
  };

  CC.rank = (a, pool) => (pool || CC.caregivers().filter(CC.isVisible)).map((c) => ({ cg: c, m: CC.score(c, a) })).sort((x, y) => Number(x.m.review) - Number(y.m.review) || y.m.total - x.m.total || y.cg.rating - x.cg.rating);

  CC.searchCaregivers = (f) => {
    const q = (f.q || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    return CC.caregivers().filter(CC.isVisible).filter((c) => {
      if (q.length) {
        const hay = [c.name, c.headline, c.bio, c.skills.map(D.need).join(' '), c.categories.map((x) => CC.category(x).name).join(' '), c.areas.map(CC.areaLabel).join(' '), c.languages.join(' ')].join(' ').toLowerCase();
        if (!q.every((t) => hay.includes(t))) return false;
      }
      if (f.cat && !c.categories.includes(f.cat)) return false;
      if (f.area && !c.areas.includes(f.area)) return false;
      if (f.maxRate && c.rate > +f.maxRate) return false;
      if (f.lang && !c.languages.includes(f.lang)) return false;
      if (f.minRating && c.rating < +f.minRating) return false;
      if (f.verified && CC.vlevel(c).id !== 'full' && CC.vlevel(c).id !== 'verified') return false;
      if (f.day && !(c.availability[f.day] || []).length) return false;
      return true;
    });
  };
})();
