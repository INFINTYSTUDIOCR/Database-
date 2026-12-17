/* Asks Claude for the case. The screen stays with the business. */
(function (g) {
  'use strict';

  function backend() {
    if (typeof g.ALICE_BACKEND === 'string' && g.ALICE_BACKEND) return g.ALICE_BACKEND;
    return 'https://alice-by-infinity.onrender.com';
  }

  function ask(industry, skin, avoid) {
    return fetch(backend() + '/demo/nexora-case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ industry: industry || '', skin: skin || 'desk', avoid: avoid || '' })
    }).then(function (r) {
      return r.text().then(function (text) {
        var data = {};
        try { data = JSON.parse(text); } catch (e) { data = {}; }
        if (!r.ok) throw new Error((data && data.message) || (r.status === 404 ? 'Claude no está en este servidor' : 'Claude no respondió'));
        if (!data.scenario || !data.scenario.crm) throw new Error('Claude no devolvió el caso');
        return data.scenario;
      });
    });
  }

  g.NexoraCaseRoll = { ask: ask };
})(typeof window !== 'undefined' ? window : globalThis);
