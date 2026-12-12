/* Sends each quote request into CrewDocket as a lead, alongside the Formspree
   email the forms already send. Off until FORM is set: paste the form id from
   CrewDocket (Leads → Request form; it is the last part of the form's link,
   crewdocket.com/r/<id>). Needs CrewDocket's leadSubmit to accept outside
   websites (CrewDocket branch website-forms). If CrewDocket is down or the id
   is wrong, nothing changes for the customer: Formspree still gets it. */
(function () {
  var FORM = '';   // e.g. 'abcd2345efgh6789'
  var URL = 'https://us-central1-crewdocket.cloudfunctions.net/leadSubmit';
  var opened = Date.now();
  window.cdLead = function (d) {
    if (!FORM || !d) return;
    var name = ((d.firstName || d.name || '') + ' ' + (d.lastName || '')).replace(/\s+/g, ' ').trim();
    var lines = [];
    if (d.service) lines.push('Service: ' + d.service);
    if (d.notes) lines.push(d.notes);
    lines.push('From ' + (d.source || location.hostname + location.pathname));
    var body = {
      form: FORM,
      name: name,
      phone: d.phone || '',
      email: d.clientEmail || d.email || '',
      address: d.address || '',
      services: d.service ? [d.service] : [],
      message: lines.join('\n'),
      website: d._gotcha || '',
      elapsedMs: Date.now() - opened
    };
    try {
      fetch(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true })
        .catch(function () {});
    } catch (e) {}
  };
})();

/* Preview guard: on any host other than the live domain (a review copy, a
   local server, a demo link), quote requests never leave the page. Formspree
   and CrewDocket are blocked, submits are stopped, and a bar says so. */
(function () {
  var live = /(^|\.)collingwoodwindowcleaning\.ca$/.test(location.hostname);
  if (live) return;
  var note = 'Preview copy: the quote form is switched off here. Call or text (647) 561-9500.';
  var realFetch = window.fetch;
  window.fetch = function (u) {
    var s = String(u && u.url || u);
    if (/formspree\.io|cloudfunctions\.net|crewdocket/.test(s)) return Promise.reject(new Error('preview: form off'));
    return realFetch.apply(this, arguments);
  };
  window.addEventListener('submit', function (e) {
    var f = e.target; if (!f || !/formspree/.test(f.action || '')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var box = f.querySelector('.preview-off') || document.createElement('p');
    box.className = 'preview-off'; box.textContent = note;
    box.style.cssText = 'margin:10px 0 0;padding:10px 12px;border-radius:10px;background:#fff7d6;color:#5a4500;font:600 14px/1.4 system-ui,sans-serif';
    f.appendChild(box);
  }, true);
  function bar() {
    if (document.getElementById('previewBar')) return;
    var b = document.createElement('div'); b.id = 'previewBar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Preview notice'); b.textContent = note;
    b.style.cssText = 'position:fixed;left:12px;bottom:12px;max-width:min(360px,calc(100vw - 24px));z-index:2147483646;pointer-events:none;background:#fff7d6;color:#5a4500;font:600 12.5px/1.35 system-ui,sans-serif;padding:8px 12px;border-radius:10px;box-shadow:0 6px 20px -8px rgba(0,0,0,.35)';
    document.body.appendChild(b);
  }
  if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar);
})();
