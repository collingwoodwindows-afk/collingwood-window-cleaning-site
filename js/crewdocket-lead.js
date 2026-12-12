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
