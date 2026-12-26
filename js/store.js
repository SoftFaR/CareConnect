/* State store: one JSON object in localStorage, seeded with believable demo data. */
(function () {
  const CC = window.CC;
  const KEY = 'careconnect.v1';
  const DAY = 864e5;
  let state = null;

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const isoDay = (offset) => {
    const d = new Date(); d.setDate(d.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  };
  const isoTs = (offset, h = 9, m = 0) => { const d = new Date(Date.now() + offset * DAY); d.setHours(h, m, 0, 0); return d.getTime(); };
  CC.isoDay = isoDay;

  function seed() {
    const D = CC.data;
    const st = {
      v: 1, role: 'seeker', caregiverId: 'cg-02', nextId: 2000,
      seeker: { id: 'u-seeker-1', name: 'Dewi Anggraini', phone: '+62 812 5550 0142', area: 'tebet' },
      assessment: null, compare: [], bookings: [], plans: {}, reports: [], handovers: [], feedback: [], complaints: [],
      circle: { members: [], posts: [] }, suspended: {}, cgOverrides: {}, hiddenFeedback: {}, categories: clone(D.categories), seen: {}
    };
    const wk = ['mon', 'tue', 'wed', 'thu', 'fri'];
    const mkBooking = (o) => {
      const per = o.days.length;
      const b = Object.assign({ area: 'tebet', notes: '', weeks: 8 }, o);
      b.rate = D.caregivers.find((c) => c.id === b.caregiverId).rate;
      b.estCost = b.rate * b.hours * per * b.weeks;
      return b;
    };
    st.bookings = [
      mkBooking({ id: 'b-1001', seekerId: 'u-seeker-1', seekerName: 'Dewi Anggraini', caregiverId: 'cg-02', recipientName: 'Pak Hartono', category: 'elderly', startDate: isoDay(-18), days: wk, shift: 'morning', startTime: '07:00', hours: 4, weeks: 12, notes: 'Early-stage dementia, knee arthritis. Please keep the morning routine consistent.', status: 'active', createdAt: isoTs(-22),
        history: [{ status: 'pending', ts: isoTs(-22), by: 'Dewi Anggraini' }, { status: 'confirmed', ts: isoTs(-21), by: 'Ratna Wulandari' }, { status: 'active', ts: isoTs(-18, 7), by: 'Ratna Wulandari' }] }),
      mkBooking({ id: 'b-1002', seekerId: 'u-seeker-1', seekerName: 'Dewi Anggraini', caregiverId: 'cg-05', recipientName: 'Pak Hartono', category: 'elderly', startDate: isoDay(-75), days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], shift: 'morning', startTime: '07:00', hours: 4, weeks: 8, notes: 'First caregiver. Moved to another city in November.', status: 'completed', createdAt: isoTs(-80),
        history: [{ status: 'pending', ts: isoTs(-80), by: 'Dewi Anggraini' }, { status: 'confirmed', ts: isoTs(-78), by: 'Maya Kusuma' }, { status: 'active', ts: isoTs(-75, 7), by: 'Maya Kusuma' }, { status: 'completed', ts: isoTs(-19, 12), by: 'Maya Kusuma' }] }),
      mkBooking({ id: 'b-1003', seekerId: 'u-seeker-2', seekerName: 'Hendra Tanoto', caregiverId: 'cg-02', recipientName: 'Ibu Marta', category: 'elderly', startDate: isoDay(5), days: ['tue', 'thu'], shift: 'afternoon', startTime: '13:00', hours: 3, weeks: 4, area: 'menteng', notes: 'Needs help with transfers and afternoon medication reminders.', status: 'pending', createdAt: isoTs(-1),
        history: [{ status: 'pending', ts: isoTs(-1), by: 'Hendra Tanoto' }] }),
      mkBooking({ id: 'b-1004', seekerId: 'u-seeker-3', seekerName: 'Maria Gunawan', caregiverId: 'cg-04', recipientName: 'Kenzo (2 yrs)', category: 'child', startDate: isoDay(3), days: wk, shift: 'afternoon', startTime: '13:00', hours: 5, weeks: 6, area: 'cilandak', status: 'confirmed', createdAt: isoTs(-4),
        history: [{ status: 'pending', ts: isoTs(-4), by: 'Maria Gunawan' }, { status: 'confirmed', ts: isoTs(-3), by: 'Ayu Pramesti' }] }),
      mkBooking({ id: 'b-1005', seekerId: 'u-seeker-4', seekerName: 'Rudi Hartono', caregiverId: 'cg-07', recipientName: 'Pak Rudi Sr.', category: 'recovery', startDate: isoDay(-10), days: ['mon', 'wed', 'fri'], shift: 'morning', startTime: '07:00', hours: 3, weeks: 6, area: 'menteng', status: 'active', createdAt: isoTs(-14),
        history: [{ status: 'pending', ts: isoTs(-14), by: 'Rudi Hartono' }, { status: 'confirmed', ts: isoTs(-13), by: 'Dimas Prakoso' }, { status: 'active', ts: isoTs(-10, 7), by: 'Dimas Prakoso' }] }),
      mkBooking({ id: 'b-1006', seekerId: 'u-seeker-5', seekerName: 'Putri Lestari', caregiverId: 'cg-06', recipientName: 'Arka (9 yrs)', category: 'special', startDate: isoDay(-60), days: ['mon', 'tue', 'wed', 'thu'], shift: 'afternoon', startTime: '13:00', hours: 3, weeks: 8, area: 'kebayoran', status: 'completed', createdAt: isoTs(-66),
        history: [{ status: 'pending', ts: isoTs(-66), by: 'Putri Lestari' }, { status: 'confirmed', ts: isoTs(-64), by: 'Rina Hartati' }, { status: 'active', ts: isoTs(-60, 13), by: 'Rina Hartati' }, { status: 'completed', ts: isoTs(-5, 17), by: 'Rina Hartati' }] }),
      mkBooking({ id: 'b-1007', seekerId: 'u-seeker-2', seekerName: 'Hendra Tanoto', caregiverId: 'cg-01', recipientName: 'Ibu Marta', category: 'elderly', startDate: isoDay(-8), days: ['mon', 'wed'], shift: 'morning', startTime: '07:00', hours: 4, weeks: 4, area: 'tebet', status: 'cancelled', createdAt: isoTs(-12),
        history: [{ status: 'pending', ts: isoTs(-12), by: 'Hendra Tanoto' }, { status: 'cancelled', ts: isoTs(-11), by: 'Hendra Tanoto' }] }),
      mkBooking({ id: 'b-1008', seekerId: 'u-seeker-3', seekerName: 'Maria Gunawan', caregiverId: 'cg-03', recipientName: 'Oma Lien', category: 'recovery', startDate: isoDay(7), days: ['mon', 'tue', 'wed', 'thu', 'fri'], shift: 'evening', startTime: '18:00', hours: 4, weeks: 3, area: 'kelapa-gading', status: 'pending', createdAt: isoTs(0, 8),
        history: [{ status: 'pending', ts: isoTs(0, 8), by: 'Maria Gunawan' }] })
    ];

    st.plans['b-1001'] = {
      version: 3, updatedAt: isoTs(-9, 18), updatedBy: 'Dewi Anggraini', acknowledgedBy: 'Ratna Wulandari', acknowledgedAt: isoTs(-8, 8),
      recipient: { name: 'Pak Hartono', age: 78, conditions: 'Early-stage dementia, knee osteoarthritis, high blood pressure', mobility: 'Walks with a cane; needs standby help on stairs and in the bathroom', allergies: 'Penicillin', diet: 'Low salt; soft foods for dinner' },
      goals: ['Keep a calm, predictable morning routine', 'Walk at least 10 minutes every day', 'Take medication on time without distress'],
      routine: [
        { id: 'r1', time: '07:30', task: 'Morning wash and dressing with support', type: 'hygiene' },
        { id: 'r2', time: '08:00', task: 'Breakfast and fluids', type: 'meal' },
        { id: 'r3', time: '09:00', task: 'Medication reminder', type: 'medication' },
        { id: 'r4', time: '09:30', task: 'Gentle walk in the garden or hallway', type: 'activity' },
        { id: 'r5', time: '10:30', task: 'Memory activity: photo album or favourite music', type: 'activity' },
        { id: 'r6', time: '11:30', task: 'Prepare lunch for later and tidy the kitchen', type: 'meal' }
      ],
      meds: [{ id: 'm1', name: 'Blood pressure tablet', dose: '1 tablet', time: '08:30' }, { id: 'm2', name: 'Memory support tablet', dose: '1 tablet', time: '09:00' }],
      safety: ['Fall risk in the bathroom: keep the mat in place and stay close', 'May become anxious around 11:00. Music and a snack help', 'Do not leave the front gate unlocked'],
      contacts: [{ name: 'Dewi Anggraini', phone: '+62 812 5550 0142', relation: 'Daughter, primary contact' }, { name: 'Arif Anggraini', phone: '+62 813 5550 0188', relation: 'Son' }, { name: 'Dr. Lim Clinic Tebet', phone: '+62 21 5550 0110', relation: 'Family doctor' }],
      prefs: { likes: 'Keroncong music, sweet tea, talking about his years as a teacher', avoid: 'Rushing him, loud TV, being corrected in front of others' },
      changelog: [{ v: 1, ts: isoTs(-20), by: 'Dewi Anggraini', note: 'Plan created' }, { v: 2, ts: isoTs(-15, 20), by: 'Dewi Anggraini', note: 'Added memory activity and anxiety note' }, { v: 3, ts: isoTs(-9, 18), by: 'Dewi Anggraini', note: 'Adjusted medication time to 08:30 and 09:00' }]
    };
    st.plans['b-1002'] = clone(st.plans['b-1001']);
    Object.assign(st.plans['b-1002'], { version: 2, acknowledgedBy: 'Maya Kusuma', acknowledgedAt: isoTs(-74), updatedAt: isoTs(-40), changelog: [{ v: 1, ts: isoTs(-76), by: 'Dewi Anggraini', note: 'Plan created' }, { v: 2, ts: isoTs(-40), by: 'Dewi Anggraini', note: 'Added walking goal' }] });

    // Daily reports for the active booking: last weekdays before today.
    const pat = [4, 3, 4, 5, 4, 3, 4, 4, 5, 4, 3, 4];
    const dn = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    let i = 0;
    for (let off = -14; off <= -1; off++) {
      const d = new Date(Date.now() + off * DAY);
      if (!wk.includes(dn[d.getDay()]) || off < -17) continue;
      const mood = pat[i % pat.length];
      const plan = st.plans['b-1001'];
      st.reports.push({
        id: 'rp-' + (100 + i), bookingId: 'b-1001', caregiverId: 'cg-02', date: isoDay(off), mood,
        meals: { breakfast: i % 5 === 3 ? 'partial' : 'good', lunch: 'good', dinner: 'n/a' }, water: 5 + (i % 3),
        tasks: plan.routine.map((t, k) => ({ id: t.id, task: t.task, status: (i === 2 && k === 3) ? 'skipped' : (i === 6 && k === 4) ? 'partial' : 'done', reason: (i === 2 && k === 3) ? 'Rainy morning, did indoor stretching instead' : '' })),
        meds: plan.meds.map((m) => ({ id: m.id, name: m.name, given: true })),
        activities: ['Looked at wedding album and talked about school days', 'Listened to keroncong while folding laundry', 'Short walk in the garden, 12 minutes', 'Played dominoes for 20 minutes'][i % 4],
        incident: i === 5 ? { has: true, severity: 'minor', text: 'Slipped on a wet bathroom tile while turning. Held him, no injury. Mat moved to the doorway.' } : { has: false, severity: '', text: '' },
        note: ['Good morning overall. A little confused at 10:45, settled with music.', 'Quiet today. Ate less breakfast but drank well.', 'Cheerful, asked about Dewi twice.', 'Very sharp today, remembered the neighbour’s name.'][i % 4],
        createdAt: isoTs(off, 11, 40)
      });
      i++;
    }

    st.handovers = [{
      id: 'h-1', bookingId: 'b-1001', fromId: 'cg-05', fromName: 'Maya Kusuma', toId: 'cg-02', toName: 'Ratna Wulandari', reason: 'Previous caregiver relocated',
      rhythm: 'Wakes around 06:30. Breakfast at 08:00. Calmest in the morning, can become anxious after 11:00.',
      works: 'Keroncong music, sweet tea, asking about his years as a teacher. Slow, one-step instructions.',
      avoid: 'Rushing, correcting him in front of others, the TV on loud.',
      health: 'Watch the bathroom floor: he slipped once. Knee pain is worse after rain. Penicillin allergy.',
      family: 'Dewi prefers a short written note each day and a call for anything unusual. Arif calls on Sundays.',
      open: 'Still deciding on a grab rail in the bathroom. Dentist appointment to be booked.',
      createdBy: 'Dewi Anggraini', createdAt: isoTs(-19, 17), acknowledgedAt: isoTs(-18, 7)
    }];

    st.circle.members = [
      { id: 'cm-1', name: 'Dewi Anggraini', relation: 'Daughter', role: 'coordinator', status: 'active', email: 'dewi.anggraini@example.com', perms: { reports: true, plan: true, editPlan: true, alerts: true } },
      { id: 'cm-2', name: 'Arif Anggraini', relation: 'Son', role: 'family', status: 'active', email: 'arif.a@example.com', perms: { reports: true, plan: true, editPlan: false, alerts: true } },
      { id: 'cm-3', name: 'Bu Sari', relation: 'Aunt', role: 'viewer', status: 'active', email: 'sari.w@example.com', perms: { reports: true, plan: false, editPlan: false, alerts: false } },
      { id: 'cm-4', name: 'Dr. Lim Clinic Tebet', relation: 'Family doctor', role: 'viewer', status: 'invited', email: 'clinic@example.com', perms: { reports: false, plan: true, editPlan: false, alerts: false } }
    ];
    st.circle.posts = [
      { id: 'cp-1', by: 'Arif Anggraini', text: 'I will take Dad to the clinic on Saturday. Can someone note his latest blood pressure readings?', ts: isoTs(-5, 19) },
      { id: 'cp-2', by: 'Dewi Anggraini', text: 'Thanks Arif. Ratna logs the readings in the daily report, I will export the history for the visit.', ts: isoTs(-5, 20) }
    ];

    st.feedback = [{ id: 'f-1', bookingId: 'b-1002', caregiverId: 'cg-05', by: 'Dewi Anggraini', ratings: { punctuality: 5, communication: 5, care: 5, compatibility: 5 }, accuracy: 'close', comment: 'Maya was wonderful with my father. The score predicted it well.', ts: isoTs(-18), status: 'published' },
      { id: 'f-2', bookingId: 'b-1006', caregiverId: 'cg-06', by: 'Putri Lestari', ratings: { punctuality: 5, communication: 4, care: 5, compatibility: 5 }, accuracy: 'close', comment: 'Arka made real progress in routines.', ts: isoTs(-4), status: 'published' }];
    st.complaints = [
      { id: 'c-1', bookingId: 'b-1005', caregiverId: 'cg-07', by: 'Rudi Hartono', category: 'Punctuality', severity: 'medium', text: 'Arrived 40 minutes late twice this week without notice.', status: 'open', createdAt: isoTs(-3), resolution: '' },
      { id: 'c-2', bookingId: 'b-1006', caregiverId: 'cg-06', by: 'Putri Lestari', category: 'Communication', severity: 'low', text: 'Wanted notes sooner after sessions.', status: 'resolved', createdAt: isoTs(-30), resolution: 'Caregiver agreed to send the note within one hour of each session.' }
    ];
    return st;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        try { const s = JSON.parse(raw); if (s && (s.v === 1 || s.v === 2)) return migrate(s); }
        catch (_) {}
        CC._recoveryRaw = raw; CC._storageError = true;
      }
    } catch (e) { CC._storageError = true; }
    return migrate(seed());
  }
  function migrate(s) {
    // Legacy records used names as identifiers. Keep each family/name pair together.
    const recipients = s.recipients || {};
    const keys = new Map(Object.values(recipients).map(r => [r.seekerId + '\\0' + r.name, r.id]));
    for (const b of s.bookings || []) {
      const key = b.seekerId + '\\0' + b.recipientName;
      if (!b.recipientId) b.recipientId = keys.get(key) || 'recipient-' + (++s.nextId);
      keys.set(key, b.recipientId);
      recipients[b.recipientId] = recipients[b.recipientId] || { id: b.recipientId, seekerId: b.seekerId, name: b.recipientName };
    }
    s.recipients = recipients; s.v = 2;
    return s;
  }
  CC.S = () => (state || (state = load()));
  CC.save = () => {
    if (CC._recoveryRaw) { CC.toast?.('Existing data could not be read. Export it before resetting the demo.', 'err'); return false; }
    if (CC._externalChange) { CC.toast?.('Another tab changed the data. Export your changes or reload before saving.', 'err'); return false; }
    try { localStorage.setItem(KEY, JSON.stringify(CC.S())); CC._storageError = false; if (CC._submittingForm && CC.clearSubmittedDraft) CC.clearSubmittedDraft(CC._submittingForm); return true; }
    catch (e) {
      CC._storageError = true;
      if (CC.toast) CC.toast('Storage failed. Changes are only in memory; export a backup before closing.', 'err');
      return false;
    }
  };
  CC.exportState = () => CC.download('careconnect-demo-backup.json', CC._recoveryRaw || JSON.stringify(CC.S(), null, 2), 'application/json');
  CC.audit = (action, target, detail) => {
    const s = CC.S(); s.auditLog = s.auditLog || [];
    s.auditLog.unshift({ id: CC.uid('audit'), at: Date.now(), role: s.role, action, target, detail: String(detail || '') });
    CC.save();
  };
  CC.resetData = () => { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } CC._recoveryRaw = null; if (CC.clearDrafts) CC.clearDrafts(); CC.clearPlanDrafts?.(); state = migrate(seed()); CC.save(); };
  CC.uid = (p) => { const s = CC.S(); s.nextId += 1; return p + '-' + s.nextId; };

  /* ---- Derived views ---- */
  CC.cg = (id) => {
    const S = CC.S();
    const base = CC.data.caregivers.find((c) => c.id === id);
    if (!base) return null;
    const ov = S.cgOverrides[id] || {};
    const c = Object.assign({}, base, ov, {
      verification: Object.assign({}, base.verification, ov.verification || {}),
      passport: Object.assign({}, base.passport, ov.passport || {})
    });
    const fb = S.feedback.filter((f) => f.caregiverId === id && f.status === 'published' && !S.hiddenFeedback[f.id]);
    if (fb.length) {
      const avg = fb.reduce((a, f) => a + (f.ratings.punctuality + f.ratings.communication + f.ratings.care + f.ratings.compatibility) / 4, 0);
      const total = base.reviews + fb.length;
      c.rating = Math.round(((base.rating * base.reviews + avg) / total) * 10) / 10;
      c.reviews = total;
      const close = fb.filter((f) => f.accuracy === 'close').length;
      if (base.accuracy) c.accuracy = Math.round((base.accuracy * base.reviews + (close / fb.length) * 100 * fb.length) / total);
      else c.accuracy = Math.round((close / fb.length) * 100);
    }
    return c;
  };
  CC.caregivers = () => CC.data.caregivers.map((c) => CC.cg(c.id));
  CC.vlevel = (c) => {
    const v = c.verification, n = Object.values(v).filter((x) => x === 'verified').length;
    if (Object.values(v).some((x) => x === 'rejected')) return { id: 'rejected', label: 'Verification failed', cls: 'bad', icon: 'shield-x' };
    if (n === 4) return { id: 'full', label: 'Fully verified', cls: 'ok', icon: 'badge-check' };
    if (v.identity === 'verified' && v.background === 'verified') return { id: 'verified', label: 'Verified', cls: 'ok', icon: 'shield-check' };
    return { id: 'review', label: 'Verification in review', cls: 'warn', icon: 'shield-alert' };
  };
  CC.isVisible = (c) => c.status === 'active' && !CC.S().suspended[c.id] && CC.vlevel(c).id !== 'rejected';
  CC.category = (id) => CC.S().categories.find((c) => c.id === id) || { id, name: id, icon: 'heart' };
  CC.bookingOf = (id) => CC.S().bookings.find((b) => b.id === id);
  CC.myBookings = () => {
    const S = CC.S();
    if (S.role === 'caregiver') return S.bookings.filter((b) => b.caregiverId === S.caregiverId);
    if (S.role === 'admin') return S.bookings.slice();
    return S.bookings.filter((b) => b.seekerId === S.seeker.id);
  };
  CC.activeBookings = () => CC.myBookings().filter((b) => b.status === 'confirmed' || b.status === 'active');
  CC.allUsers = () => {
    const S = CC.S();
    const u = CC.data.seedUsers.map((x) => ({ id: x[0], name: x[1], role: x[2], email: x[3] }));
    CC.data.caregivers.forEach((c) => u.push({ id: c.id, name: c.name, role: 'caregiver', email: c.name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com' }));
    return u.map((x) => Object.assign(x, { suspended: !!S.suspended[x.id] }));
  };
})();
