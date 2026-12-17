/**
 * Ports the approved skins. The skin HTML and CSS stay as designed.
 * A scenario is posted in only when the call already has one.
 */
(function (g) {
  'use strict';

  var FILES = {
    Telecom: 'skins/skin-telecom.html',
    Healthcare: 'skins/skin-healthcare.html?v=roll2',
    Hotel: 'skins/skin-hotel.html',
    Hospitality: 'skins/skin-hotel.html',
    Tourism: 'skins/skin-hotel.html',
    Airline: 'skins/skin-airline.html?v=roll',
    'Travel / Airline': 'skins/skin-airline.html?v=roll',
    Finance: 'skins/skin-telecom.html',
    'Retail / E-commerce': 'skins/skin-appliances.html?v=v3',
    Retail: 'skins/skin-appliances.html?v=v3',
    Appliances: 'skins/skin-appliances.html?v=v3',
    'Technology / SaaS': 'skins/skin-telecom.html',
    Technology: 'skins/skin-telecom.html',
    Education: 'skins/skin-telecom.html',
    'Utilities / Energy': 'skins/skin-telecom.html',
    Utilities: 'skins/skin-telecom.html',
    Insurance: 'skins/skin-insurance.html?v=chrome',
    'Car rental': 'skins/skin-car-rental.html?v=v3',
    'Corporate / B2B': 'skins/skin-telecom.html',
    Corporate: 'skins/skin-telecom.html'
  };

  var NATIVE = {
    'skins/skin-telecom.html': 'Telecom',
    'skins/skin-healthcare.html?v=roll2': 'Healthcare',
    'skins/skin-airline.html?v=roll': 'Travel / Airline',
    'skins/skin-hotel.html': 'Hotel',
    'skins/skin-appliances.html?v=v3': 'Retail / E-commerce',
    'skins/skin-insurance.html?v=chrome': 'Insurance',
    'skins/skin-car-rental.html?v=v3': 'Car rental'
  };

  function cfg() {
    try { return JSON.parse(localStorage.getItem('nexora_scenario') || '{}') || {}; }
    catch (e) { return {}; }
  }

  function industryOf(sc) {
    if (sc && sc.module === 'hotel_front_desk') return 'Hotel';
    if (sc && sc.industry) return sc.industry;
    if (typeof g.crmIndustryFromConfig === 'function') {
      try { return g.crmIndustryFromConfig(cfg()); } catch (e) {}
    }
    return '';
  }

  function packFor(ind) {
    var pack = g.NEXORA_PACK_SCENARIOS || [];
    var rows = pack.filter(function (row) {
      if (!row) return false;
      if (ind === 'Hotel') return row.module === 'hotel_front_desk';
      return row.industry === ind;
    });
    return rows[0] || null;
  }

  function enrichFromPack(sc) {
    if (!sc) return sc;
    var pack = g.NEXORA_PACK_SCENARIOS || [];
    var full = null;
    if (sc.id) {
      full = pack.filter(function (row) { return row && row.id === sc.id; })[0];
    }
    if (!full) return sc;
    try {
      var merged = JSON.parse(JSON.stringify(full));
      Object.keys(sc).forEach(function (k) {
        if (sc[k] != null && sc[k] !== '') merged[k] = sc[k];
      });
      if (!merged.crm && full.crm) merged.crm = full.crm;
      if (!merged.customer && full.customer) merged.customer = full.customer;
      if (!merged.brief && full.brief) merged.brief = full.brief;
      return merged;
    } catch (e) {
      return sc;
    }
  }

  function enrichFromPack(sc) {
    if (!sc) return sc;
    var pack = g.NEXORA_PACK_SCENARIOS || [];
    var full = null;
    if (sc.id) {
      full = pack.filter(function (row) { return row && row.id === sc.id; })[0];
    }
    if (!full) return sc;
    try {
      var merged = JSON.parse(JSON.stringify(full));
      Object.keys(sc).forEach(function (k) {
        if (sc[k] != null && sc[k] !== '') merged[k] = sc[k];
      });
      if (!merged.crm && full.crm) merged.crm = full.crm;
      if (!merged.customer && full.customer) merged.customer = full.customer;
      if (!merged.brief && full.brief) merged.brief = full.brief;
      return merged;
    } catch (e) {
      return sc;
    }
  }

  function withCustomer(sc) {
    if (!sc || (sc.customer && sc.customer.name) || (sc.guest && sc.guest.name)) return sc;
    var p = sc.profileSeed;
    if (!p) return sc;
    try { sc = JSON.parse(JSON.stringify(sc)); } catch (e) { return sc; }
    var name = [p.firstName, p.lastName].filter(Boolean).join(' ');
    var zip = (String(p.address || '').match(/\b\d{5}\b/) || [''])[0];
    var person = {
      name: name,
      phone: p.phone || '',
      account: p.account || '',
      email: p.email || '',
      address: p.address || '',
      dob: p.dob || '',
      member_since: p.memberSince || '',
      memberSince: p.memberSince || '',
      segment: p.segment || sc.industry || '',
      license4: p.license4 || '',
      identity_verification: { method: 'Last 4 SSN + ZIP', expected: { ssn4: p.ssn4 || '', zip: zip, dob: p.dob || '', license4: p.license4 || '' } },
      persona: { mood: sc.mood || '' }
    };
    sc.customer = person;
    sc.guest = person;
    return sc;
  }

  function usable(sc) {
    return !!(sc && sc.crm && (sc.crm.billing || sc.crm.reservation || sc.crm.folio || sc.crm.services));
  }

  function choose(sc) {
    var type = (sc && sc.type) || '';
    var eng = cfg().type || '';
    if (type === 'star_interview' || type === 'interview' || eng === 'star_interview' || eng === 'mock_interview') {
      return { file: 'skins/skin-interview-panel.html', scenario: null };
    }
    if (type === 'corporate' || type === 'presentation' || type === 'meeting' || eng === 'presentation' || eng === 'team_meeting') {
      return { file: 'skins/skin-presentation-panel.html', scenario: null };
    }
    var ind = industryOf(sc);
    var file = FILES[ind];
    if (!file) return null;
    sc = withCustomer(enrichFromPack(sc || {}));
    var data = usable(sc) ? sc : withCustomer(packFor(ind));
    if (file === 'skins/skin-telecom.html' && data && data.crm && data.crm.billing && (!data.crm.billing.taxes || !data.crm.billing.taxes.length)) {
      try {
        data = JSON.parse(JSON.stringify(data));
        data.crm.billing.taxes = [{ name: 'Tax', rate: 0, amount: 0 }];
      } catch (e) {}
    }
    return { file: file, scenario: data, industry: ind };
  }

  function frame() {
    var el = document.getElementById('nx-approved-skin');
    if (el) return el;
    el = document.createElement('iframe');
    el.id = 'nx-approved-skin';
    el.title = 'Nexora';
    el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#F7F5FC';
    document.body.appendChild(el);
    return el;
  }

  function post(el, hit) {
    if (!hit || !hit.scenario || !el.contentWindow) return;
    el.contentWindow.postMessage({ type: 'nexora-scenario', scenario: hit.scenario }, '*');
    if (hit.file === 'skins/skin-hotel.html' && hit.scenario.mode && hit.scenario.mode !== 'phone') {
      el.contentWindow.postMessage({ type: 'nexora-mode', mode: 'desk' }, '*');
    }
  }

  function skinKey(file) {
    var f = String(file || '');
    if (f.indexOf('airline') >= 0) return 'airline';
    if (f.indexOf('healthcare') >= 0) return 'clinic';
    if (f.indexOf('appliances') >= 0) return 'appliance';
    if (f.indexOf('car-rental') >= 0) return 'rental';
    if (f.indexOf('hotel') >= 0) return 'hotel';
    if (f.indexOf('insurance') >= 0) return 'insurance';
    if (f.indexOf('telecom') >= 0) return 'desk';
    return '';
  }

  function rollNote(text) {
    var n = document.getElementById('nx-fix-note');
    if (n) n.textContent = text;
  }

  function veil(on, text) {
    var v = document.getElementById('nx-roll-veil');
    if (!v) {
      v = document.createElement('div');
      v.id = 'nx-roll-veil';
      v.style.cssText = 'position:fixed;top:48px;left:0;right:0;bottom:0;z-index:100001;display:none;align-items:center;justify-content:center;background:#F7F5FC;color:#5B0FA8;font:700 16px Inter,system-ui,sans-serif;';
      document.body.appendChild(v);
    }
    v.textContent = text || 'Claude está armando el caso';
    v.style.display = on ? 'flex' : 'none';
  }

  function deliver(el, hit) {
    var src = hit.file;
    el._nxHit = hit;
    el.style.display = 'block';
    el.style.visibility = 'visible';
    if (el.getAttribute('data-src') !== src) {
      el.setAttribute('data-src', src);
      el.onload = function () { post(el, el._nxHit); };
      el.src = src;
    } else {
      post(el, hit);
    }
    g.__nexoraSkinHit = { file: hit.file, native: NATIVE[hit.file] || '', industry: hit.industry || '', title: (hit.scenario && hit.scenario.title) || '' };
  }

  function mount(sc) {
    var hit = choose(sc || {});
    if (!hit) return false;
    var el = frame();
    var key = skinKey(hit.file);
    g.__nxCaseSeq = (g.__nxCaseSeq || 0) + 1;
    var seq = g.__nxCaseSeq;
    if (key && g.NexoraCaseRoll && g.NexoraCaseRoll.ask) {
      el.style.visibility = 'hidden';
      veil(true, 'Claude está armando el caso');
      rollNote('Claude está armando el caso');
      g.NexoraCaseRoll.ask(hit.industry, key, g.__nexoraLastTitle || '').then(function (fresh) {
        if (seq !== g.__nxCaseSeq) return;
        hit.scenario = fresh;
        g.__nexoraLastTitle = fresh.title || '';
        deliver(el, hit);
        veil(false);
        rollNote((fresh.title || hit.industry || '') );
      }).catch(function (err) {
        if (seq !== g.__nxCaseSeq) return;
        veil(true, (err && err.message) || 'Claude no respondió');
        rollNote((err && err.message) || 'Claude no respondió');
      });
      g.__nexoraSkinHit = { file: hit.file, native: NATIVE[hit.file] || '', industry: hit.industry || '', title: '' };
      var legacyWait = document.getElementById('crm-main');
      if (legacyWait) legacyWait.style.display = 'none';
      var emptyWait = document.getElementById('empty-state');
      if (emptyWait) emptyWait.style.display = 'none';
      return true;
    }
    deliver(el, hit);
    var legacy = document.getElementById('crm-main');
    if (legacy) legacy.style.display = 'none';
    var empty = document.getElementById('empty-state');
    if (empty) empty.style.display = 'none';
    return true;
  }

  function preview(name) {
    var map = {
      telecom: 'skins/skin-telecom.html',
      healthcare: 'skins/skin-healthcare.html',
      health: 'skins/skin-healthcare.html',
      airline: 'skins/skin-airline.html',
      hotel: 'skins/skin-hotel.html',
      'hotel-desk': 'skins/skin-hotel.html',
      interview: 'skins/skin-interview-panel.html',
      presentation: 'skins/skin-presentation-panel.html'
    };
    var file = map[name];
    if (!file) return;
    var el = frame();
    el.style.zIndex = '100001';
    el.style.display = 'block';
    el.setAttribute('data-src', file + '#' + name);
    el.onload = function () {
      if (name === 'hotel-desk') el.contentWindow.postMessage({ type: 'nexora-mode', mode: 'desk' }, '*');
    };
    el.src = file;
  }

  g.mountNexoraSkin = mount;
  g.nexoraSkinPreview = preview;

  function benchOn() {
    try { return new URLSearchParams(location.search).get('nxfix') === '1'; }
    catch (e) { return false; }
  }

  function openRow(row) {
    var el = frame();
    mount(row);
    el.style.cssText = 'position:fixed;top:48px;left:0;width:100%;height:calc(100vh - 48px);border:0;z-index:100001;background:#F7F5FC';
  }

  function buildBench() {
    var rows = (g.NEXORA_PACK_SCENARIOS || []).slice();
    var bar = document.createElement('div');
    bar.id = 'nx-fix-bar';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;height:48px;z-index:100002;display:flex;align-items:center;gap:8px;padding:0 12px;background:#1E1B2E;color:#fff;font:13px/1.2 Inter,system-ui,sans-serif;';
    var sel = document.createElement('select');
    sel.style.cssText = 'flex:1;min-width:0;height:32px;border-radius:8px;border:0;padding:0 8px;font:inherit;background:#fff;color:#1E1B2E;';
    rows.forEach(function (row, i) {
      var o = document.createElement('option');
      o.value = String(i);
      o.textContent = row.id + ' · ' + (row.industry || row.module || '') + ' · ' + (row.title || '');
      sel.appendChild(o);
    });
    function btn(label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'height:32px;border:0;border-radius:8px;padding:0 12px;font:inherit;font-weight:700;background:#7C3AED;color:#fff;cursor:pointer;flex:none;';
      return b;
    }
    var prev = btn('Anterior');
    var next = btn('Siguiente');
    var note = document.createElement('span');
    note.id = 'nx-fix-note';
    note.style.cssText = 'opacity:.85;font-size:12px;white-space:nowrap;flex:none;';
    function show(i) {
      if (!rows.length) return;
      if (i < 0) i = 0;
      if (i > rows.length - 1) i = rows.length - 1;
      sel.value = String(i);
      var row = rows[i];
      openRow(row);
      var hit = g.__nexoraSkinHit || {};
      var borrowed = hit.native && hit.industry && hit.native !== hit.industry;
      if (!note.textContent || note.textContent.indexOf('Claude') !== 0) {
        note.textContent = (i + 1) + ' de ' + rows.length + (hit.title ? ' · ' + hit.title : '') + (borrowed ? ' · piel de ' + hit.native : '');
      }
      try { history.replaceState(null, '', '?nxfix=1&sc=' + encodeURIComponent(row.id)); } catch (e) {}
    }
    sel.onchange = function () { show(Number(sel.value)); };
    prev.onclick = function () { show(Number(sel.value) - 1); };
    next.onclick = function () { show(Number(sel.value) + 1); };
    bar.appendChild(prev);
    bar.appendChild(sel);
    bar.appendChild(next);
    bar.appendChild(note);
    var hide = document.createElement('style');
    hide.textContent = '#autoin-screen,#qa-screen,#incoming-overlay,#call-overlay{display:none!important}';
    document.head.appendChild(hide);
    document.body.appendChild(bar);
    var start = 0;
    try {
      var want = new URLSearchParams(location.search).get('sc');
      var found = rows.findIndex(function (r) { return r.id === want; });
      if (found >= 0) start = found;
    } catch (e) {}
    show(start);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (benchOn()) { buildBench(); return; }
    var q = '';
    try { q = new URLSearchParams(location.search).get('nxskin') || ''; } catch (e) {}
    if (q) preview(q);
  });
})(window);
