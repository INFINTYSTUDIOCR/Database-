/**
 * One case record for the voice and the CRM.
 * Industry only picks the skin. Facts come from the scenario.
 */
var NEXORA_CRM_CASE = (function () {
  'use strict';

  var SKIN = {
    Education:  { Services: 'Student Record', Billing: 'Tuition & Fees', 'Payment methods': 'Financial Aid', Notes: 'Advisor Notes' },
    Finance:    { Services: 'Accounts & Products', Billing: 'Statements', 'Payment methods': 'Payment', Notes: 'Account Notes' },
    Corporate:  { Services: 'Account & Contracts', Billing: 'Invoices', 'Payment methods': 'Payment', Notes: 'Account Notes' },
    Telecom:    { Services: 'Plan & Lines', Billing: 'Usage & Charges', 'Payment methods': 'Payment', Notes: 'Support Notes' },
    Healthcare: { Services: 'Patient Info', Billing: 'Insurance', 'Payment methods': 'Appointments', Notes: 'Medical Notes' },
    Tourism:    { Services: 'Reservations', Billing: 'Charges', 'Payment methods': 'Payment' },
    Hospitality:{ Services: 'Reservations', Billing: 'Charges', 'Payment methods': 'Payment' },
    Retail:     { Services: 'Orders', Billing: 'Refunds', 'Payment methods': 'Payment' },
    Technology: { Services: 'Products', Billing: 'Billing', 'Payment methods': 'Payment', Notes: 'Support Notes' },
    Airline:    { Services: 'Flights', Billing: 'Charges', 'Payment methods': 'Payment', Notes: 'Notes' },
    Hotel:      { Services: 'Reservation', Billing: 'Folio', 'Payment methods': 'Payment', Notes: 'Guest notes', Changes: 'Modifications' },
    Utilities:  { Services: 'Service', Billing: 'Bill', 'Payment methods': 'Payment', Notes: 'Account notes' },
    Insurance:  { Services: 'Policy', Billing: 'Premium', 'Payment methods': 'Payment', Notes: 'Claim notes' }
  };

  function money(n) {
    if (n == null || n === '') return '';
    if (typeof n === 'number') return '$' + n.toFixed(2);
    return String(n);
  }

  function pushService(list, row) {
    if (!row || !row.name) return;
    list.push(row);
  }

  function collect(sc, p) {
    sc = sc || {};
    p = p || {};
    var crm = sc.crm || {};
    var brief = sc.brief || {};
    var services = [];

    (crm.services || []).forEach(function (s) {
      var price = s.price || '';
      if (!price && s.price_monthly != null && Number(s.price_monthly)) {
        price = '$' + Number(s.price_monthly).toFixed(2) + '/mo';
      }
      pushService(services, {
        name: s.name,
        price: price,
        desc: [s.detail, s.status].filter(Boolean).join(' · '),
        status: s.status || 'On file'
      });
    });

    if (crm.reservation) {
      var r = crm.reservation;
      pushService(services, {
        name: r.room_type || r.confirmation || 'Reservation',
        price: r.nightly_rate != null ? '$' + Number(r.nightly_rate).toFixed(2) + '/night' : '',
        desc: [r.rate_plan, r.check_in && r.check_out ? (r.check_in + ' → ' + r.check_out) : '', r.nights ? (r.nights + ' nights') : '', r.guests, r.bed, r.room_number && r.room_number !== 'TBD' ? ('Room ' + r.room_number) : '', r.cancellation_policy, r.booked_via].filter(Boolean).join(' · '),
        status: r.cancellation_policy || 'Reserved'
      });
    }

    (crm.activities || []).forEach(function (a) {
      if (!a) return;
      pushService(services, {
        name: a.name || a.title || 'Activity',
        price: a.price != null ? money(a.price) : '',
        desc: [a.quantity ? ('Qty ' + a.quantity) : '', a.detail || a.description || ''].filter(Boolean).join(' · '),
        status: a.status || 'On file'
      });
    });

    if (!services.length) {
      (p.services || []).forEach(function (s) {
        pushService(services, {
          name: s.name,
          price: s.price || '',
          desc: s.desc || '',
          status: 'On file'
        });
      });
    }

    var bill = crm.billing || crm.folio || {};
    var statement = (bill.statement || []).map(function (line) {
      return {
        date: line.date || '',
        description: line.description || line.type || '',
        amount: money(line.amount)
      };
    });
    if (!statement.length) {
      (p.billingNotes || []).forEach(function (n) {
        statement.push({
          date: n.date || '',
          description: [n.label, n.note].filter(Boolean).join(' — '),
          amount: n.amount || ''
        });
      });
    }

    var payments = (crm.payment_methods || []).map(function (m) {
      return {
        name: (m.network || 'Card') + (m.last4 ? (' · ' + m.last4) : ''),
        desc: [m.expires ? ('Exp ' + m.expires) : '', m.note || '', m.status || ''].filter(Boolean).join(' · ')
      };
    });
    (bill.payments || []).forEach(function (pay) {
      payments.push({
        name: pay.method || 'Payment',
        desc: [pay.date || '', pay.amount != null ? money(pay.amount) : ''].filter(Boolean).join(' · ')
      });
    });

    var notes = [];
    if (sc.title) notes.push({ date: 'This call', text: sc.title + (sc.desc ? (' — ' + sc.desc) : '') });
    if (brief.wants) notes.push({ date: 'Customer wants', text: brief.wants });
    if (brief.will_accept) notes.push({ date: 'Will accept', text: brief.will_accept });
    (brief.hidden_facts || []).forEach(function (fact) {
      notes.push({ date: 'Customer can confirm', text: fact });
    });
    (crm.notes || crm.guest_notes || []).forEach(function (n) {
      notes.push({ date: n.date || n.tag || 'Note', text: (n.author ? (n.author + ': ') : '') + (n.text || n.note || '') });
    });
    (sc.policies || []).forEach(function (pol) {
      notes.push({ date: 'Policy', text: typeof pol === 'string' ? pol : (pol.text || '') });
    });

    var changes = (crm.changes || crm.modifications || []).map(function (c) {
      return { when: c.date || '', what: c.text || c.type || '', by: c.type || 'Record' };
    });
    if (!changes.length && p.phone) {
      changes.push({ when: 'Today', what: 'Inbound call — ' + (sc.title || 'this case'), by: p.phone });
    }

    return {
      services: services,
      statement: statement,
      total: bill.total_charges != null ? money(bill.total_charges) : (p.total ? ('$' + Number(p.total).toFixed(2)) : ''),
      balance: bill.balance_due != null ? money(bill.balance_due) : '',
      payments: payments,
      notes: notes,
      changes: changes,
      opening: brief.opening_line || '',
      reason: brief.reason || sc.desc || sc.title || '',
      wants: brief.wants || '',
      hidden: brief.hidden_facts || []
    };
  }

  function skin(industry) {
    return SKIN[industry] || {};
  }

  return { collect: collect, skin: skin };
})();
