(function () {
  const CC = window.CC, esc = CC.esc;
  CC.route('/admin/audit', { title: 'Activity log', nav: '/admin/audit', roles: ['admin'], render() {
    const log = CC.S().auditLog || [];
    return CC.pageHead('Activity log', 'Review administrative changes recorded in this browser.') +
      (log.length ? `<div class="card"><ul class="list">${log.map(e => `<li><div><b>${esc(e.action)}</b><p class="small muted">${CC.fmtDT(e.at)} · ${esc(e.role)} · ${esc(e.target)} · ${esc(e.detail)}</p></div></li>`).join('')}</ul></div>` :
      CC.empty('clipboard-list', 'No activity yet', 'Administrative actions will appear here.'));
  } });
})();
