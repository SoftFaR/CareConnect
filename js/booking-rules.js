/* Calendar checks use local wall-clock dates and the demo's shift availability. */
(function () {
  const CC = window.CC;
  const DAY = 86400000;
  const dayIds = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const shiftAt = (hour) => hour < 6 || hour >= 22 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  function visits(b) {
    if (!b.startDate || !Array.isArray(b.days) || !b.startTime) return [];
    const start = Date.parse(b.startDate + 'T00:00:00Z');
    const parts = b.startTime.split(':').map(Number);
    const minutes = parts[0] * 60 + parts[1];
    if (!Number.isFinite(start) || !Number.isFinite(minutes)) return [];
    const out = [];
    for (let i = 0; i < Math.min(84, Math.max(1, Number(b.weeks) || 1) * 7); i++) {
      const date = new Date(start + i * DAY);
      if (b.days.includes(dayIds[date.getUTCDay()])) {
        const from = start / 60000 + i * 1440 + minutes;
        out.push([from, from + (Number(b.hours) || 0) * 60]);
      }
    }
    return out;
  }
  CC.bookingIssues = (c, b, ignoreId) => {
    const issues = [];
    if (!CC.isVisible(c)) issues.push('This caregiver is not accepting bookings.');
    if (!c.categories.includes(b.category)) issues.push('Choose a category listed in the caregiver passport.');
    if (b.area && !c.areas.includes(b.area)) issues.push('The caregiver does not serve this area.');
    const intervals = visits(b);
    if (!intervals.length) issues.push('Choose a valid visit schedule.');
    const hour = Number(String(b.startTime || '').split(':')[0]);
    if (b.startTime && shiftAt(hour) !== b.shift) issues.push('Arrival time must be within the selected time of day.');
    const unavailable = intervals.some(([from, to]) => {
      for (let minute = from; minute < to; minute += 60) {
        const d = new Date(minute * 60000);
        if (!(c.availability[dayIds[d.getUTCDay()]] || []).includes(shiftAt(d.getUTCHours()))) return true;
      }
      return false;
    });
    if (unavailable) issues.push('Some visit hours fall outside the caregiver’s availability.');
    const conflict = CC.S().bookings.some((other) => {
      if (other.id === ignoreId || other.caregiverId !== c.id || !['confirmed', 'active'].includes(other.status)) return false;
      return visits(other).some(([a, z]) => intervals.some(([x, y]) => x < z && a < y));
    });
    if (conflict) issues.push('These visits overlap an existing booking.');
    const a = Object.prototype.hasOwnProperty.call(b, 'assessmentSnapshot') ? b.assessmentSnapshot : null;
    const missing = a && a.category === b.category ? (a.essentialNeeds || []).filter((n) => !c.skills.includes(n)) : [];
    if (missing.length) issues.push('Missing essential skills: ' + missing.map(CC.data.need).join(', ') + '.');
    return issues;
  };
})();
