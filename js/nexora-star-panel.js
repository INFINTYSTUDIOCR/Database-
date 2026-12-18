/**
 * Customer Service Supervisor interview.
 * Five fixed questions. One follow-up. Claude scores the transcript and must quote it.
 */
var NexoraStarPanel = (function () {
  'use strict';

  var MALE_VOICE = { bfGb7JTLUnZebZRiFYyq: 1, eVKQybPTL0poBPxBa8L6: 1, '8WqHCYyrnUqoK70Px5EJ': 1, b4XCIIupgo5eH7TxhBNk: 1, Xh5OictnmgRO4dff7pLm: 1, NIkIuJZ8oQMuKZqwKtnm: 1, IP2syKL31S2JthzSSfZH: 1 };
  var FEMALE_VOICE = { r1KmysJdVYZjJCm4mL3b: 1, NoOVOzCQFLOvtsMoNcdT: 1, KeMlo4IJd6GMKdqA5lLY: 1, NyZqLdjqUb8SpOUKIlWT: 1, ztyYYqlYMny7nllhThgo: 1, J60xcCIM7ET7HMi7hMZu: 1, '1a0nAYA3FcNQcMMfbddY': 1, k6aNMn2EN3T8vpJSBhQw: 1 };
  var ROLE = 'Customer Service Supervisor';
  var ROSTER = [
    { firstName: 'Rajesh', lastName: 'Patel', role: 'director of operations', eth: 'indian', gender: 'male', accent: 'Indian Male', voiceId: '8WqHCYyrnUqoK70Px5EJ' },
    { firstName: 'Priya', lastName: 'Shah', role: 'head of training', eth: 'indian', gender: 'female', accent: 'Indian Female', voiceId: 'NyZqLdjqUb8SpOUKIlWT' },
    { firstName: 'Wei', lastName: 'Chen', role: 'quality manager', eth: 'chinese', gender: 'male', accent: 'Chinese Male', voiceId: 'NIkIuJZ8oQMuKZqwKtnm' },
    { firstName: 'Mei', lastName: 'Lin', role: 'talent acquisition lead', eth: 'chinese', gender: 'female', accent: 'Chinese Female', voiceId: '1a0nAYA3FcNQcMMfbddY' },
    { firstName: 'Hans', lastName: 'Mueller', role: 'operations director', eth: 'german', gender: 'male', accent: 'German Male', voiceId: 'b4XCIIupgo5eH7TxhBNk' },
    { firstName: 'Lena', lastName: 'Fischer', role: 'senior supervisor', eth: 'german', gender: 'female', accent: 'German Female', voiceId: 'ztyYYqlYMny7nllhThgo' },
    { firstName: 'Carlos', lastName: 'Torres', role: 'team lead', eth: 'latino', gender: 'male', accent: 'Latino Male', voiceId: 'IP2syKL31S2JthzSSfZH' },
    { firstName: 'Luis', lastName: 'Garcia', role: 'hiring manager', eth: 'latino', gender: 'male', accent: 'Latino Male', voiceId: 'IP2syKL31S2JthzSSfZH' },
    { firstName: 'Maria', lastName: 'Reyes', role: 'HR business partner', eth: 'latino', gender: 'female', accent: 'Latina Female', voiceId: 'k6aNMn2EN3T8vpJSBhQw' },
    { firstName: 'Adriana', lastName: 'Vargas', role: 'quality manager', eth: 'latino', gender: 'female', accent: 'Latina Female', voiceId: 'k6aNMn2EN3T8vpJSBhQw' },
    { firstName: 'Oliver', lastName: 'Clarke', role: 'operations director', eth: 'british', gender: 'male', accent: 'British Male', voiceId: 'eVKQybPTL0poBPxBa8L6' },
    { firstName: 'Sophie', lastName: 'Wright', role: 'hiring manager', eth: 'british', gender: 'female', accent: 'British Female', voiceId: 'KeMlo4IJd6GMKdqA5lLY' }
  ];
  var QUESTIONS = [
    'Tell me about a time you handled an angry customer.',
    'Tell me about a time you missed a target. What happened?',
    'Tell me about a shift when everything went wrong at once. What did you do?',
    'Tell me about a time you had to choose between the customer and company policy.',
    'Tell me about a result you delivered, and the number that proves it.'
  ];
  var PROBE = {
    scene: 'What was the situation, and what was your responsibility?',
    action: 'What did you do, step by step?',
    result: 'What was the result, and what number shows it?'
  };
  var RX = {
    S: /\b(when|last year|last month|last quarter|during|at my|in my previous|was working|one day|there was|situation|customer was|a few months ago|started)\b/i,
    T: /\b(my goal|my task|i was responsible|i had to|i needed to|i was asked|responsible for|target|had to|my responsibility)\b/i,
    A: /\bI (decided|called|listened|apologized|escalated|created|explained|reviewed|asked|showed|talked|built|offered|checked|proposed|worked|took|started|made|did|assigned|moved|taught|tested|noticed)\b/i,
    R: /\d+\s?%|\b\d+\b|as a result|the result|reduced|increased|improved|went from|dropped|saved|fell|rose/i
  };
  var PAL = [['#312E81', '#7C3AED'], ['#065F46', '#10B981'], ['#9D174D', '#EC4899'], ['#92400E', '#F59E0B'], ['#0E7490', '#22D3EE'], ['#1E3A8A', '#3B82F6'], ['#7F1D1D', '#F87171']];
  var PART_NAME = { situation: 'Situación', task: 'Tarea', action: 'Acción', result: 'Resultado', fit: 'Ajuste' };
  var FLAG_NAME = { untied: 'El número no sale de lo que hizo', repeat: 'La misma historia en otra pregunta', timeline: 'El tiempo no cierra', blame: 'Culpa a otro y no dice qué hizo' };

  var P = [], N = QUESTIONS.length, PH = 'lobby', qi = 0, att = 0, CUR = [], LOG = [], SPK = -1, CAP = '', ANS = false, sec = 0, timer = null, saying = false;
  var SHEET = null, ERR = '';
  var root = null;

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }
  function voiceMatches(person) {
    var female = person.gender === 'female';
    var accentFemale = /Female|Latina/i.test(person.voiceAccent);
    if (female !== accentFemale) return false;
    if (female && MALE_VOICE[person.voiceId]) return false;
    if (!female && FEMALE_VOICE[person.voiceId]) return false;
    var eth = person.ethnicity === 'latino' ? 'latin' : person.ethnicity;
    if (person.voiceAccent.toLowerCase().indexOf(eth) !== 0) return false;
    if (person.first.indexOf(person.firstName) < 0) return false;
    return true;
  }
  function personFrom(row) {
    return {
      firstName: row.firstName, lastName: row.lastName, name: row.firstName + ' ' + row.lastName, f: row.firstName,
      gender: row.gender, ethnicity: row.eth, voiceId: row.voiceId, voiceAccent: row.accent,
      voiceLocked: true, first: [row.firstName], role: row.role, r: row.role
    };
  }
  function introLine(p) {
    return 'Hello, my name is ' + p.name + '. I am the ' + p.role + '. Welcome.';
  }
  function drawPanel() {
    var count = 3 + Math.floor(Math.random() * 4);
    return shuffle(ROSTER).slice(0, count).map(function (row, i) {
      var person = personFrom(row);
      if (!voiceMatches(person)) throw new Error('STAR voice mismatch: ' + person.name);
      person.c = PAL[i % PAL.length];
      return person;
    });
  }
  function gap(text) {
    var c = { S: RX.S.test(text), T: RX.T.test(text), A: (text.match(/\bI\b/g) || []).length >= 2 && RX.A.test(text), R: RX.R.test(text) };
    var we = (text.match(/\b(we|our|us)\b/gi) || []).length;
    var mine = (text.match(/\bI\b/g) || []).length;
    if (!c.S || !c.T) return PROBE.scene;
    if (!c.A || we > mine) return PROBE.action;
    if (!c.R) return PROBE.result;
    return '';
  }
  function backend() {
    if (typeof window.ALICE_BACKEND === 'string' && window.ALICE_BACKEND) return window.ALICE_BACKEND;
    return 'https://alice-by-infinity.onrender.com';
  }

  function $(id) { return document.getElementById(id); }
  function ensureCss() {
    if (document.getElementById('star-panel-css')) return;
    var s = document.createElement('style');
    s.id = 'star-panel-css';
    s.textContent = '#star-panel{font-family:Inter,system-ui,sans-serif;color:#1B1230}'
      + '#star-panel .lobby{max-width:820px;margin:28px auto;background:#fff;border:1px solid #E5E0F0;border-radius:22px;padding:28px}'
      + '#star-panel .stage{background:#0F0B1E;border-radius:20px;padding:14px}'
      + '#star-panel .sbar{display:flex;justify-content:space-between;color:#fff;font-size:12.5px;font-weight:600;padding:2px 6px 12px}'
      + '#star-panel .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'
      + '#star-panel .tile{position:relative;border-radius:16px;overflow:hidden;min-height:150px;background:#1B1535;border:3px solid transparent}'
      + '#star-panel .tile.sp{border-color:#A78BFA}'
      + '#star-panel .who{position:absolute;left:10px;bottom:9px;background:rgba(0,0,0,.55);color:#fff;border-radius:8px;padding:3px 9px;font-size:12px}'
      + '#star-panel .who small{opacity:.75}'
      + '#star-panel .cap{margin:12px auto 0;background:rgba(0,0,0,.7);color:#fff;border-radius:12px;padding:10px 16px;font-size:14.5px;text-align:center;min-height:46px}'
      + '#star-panel .ctl2{display:flex;justify-content:center;gap:12px;margin-top:12px}'
      + '#star-panel .cb{height:50px;border-radius:28px;border:0;background:#2A2150;color:#fff;font-weight:700;padding:0 16px;cursor:pointer}'
      + '#star-panel .cb.red{background:#DC2626}'
      + '#star-panel .cb:disabled{opacity:.4}'
      + '#star-panel .wrap{display:grid;grid-template-columns:1.4fr .8fr;gap:14px;padding:16px}'
      + '#star-panel .side{background:#fff;border:1px solid #E5E0F0;border-radius:16px;padding:14px}'
      + '#star-panel textarea{width:100%;min-height:140px;border:1.5px solid #E5E0F0;border-radius:12px;padding:10px;font:inherit}'
      + '#star-panel .btn{border:0;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer;background:#5B0FA8;color:#fff}'
      + '#star-panel .q{margin-top:14px;padding-top:12px;border-top:1px solid #E5E0F0}'
      + '#star-panel .pt{font-size:13px;margin:4px 0}'
      + '@media(max-width:900px){#star-panel .wrap{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }
  function face(p) {
    return '<div style="height:150px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,' + p.c[0] + ',' + p.c[1] + ');color:#fff;font-size:42px;font-weight:800;">' + esc(p.f.charAt(0)) + '</div>';
  }
  function tile(i) {
    var p = P[i];
    return '<div class="tile ' + (SPK === i ? 'sp' : '') + '">' + face(p)
      + '<div class="who">' + esc(p.name) + ' <small>' + esc(p.r) + ' · ' + esc(p.voiceAccent) + '</small></div></div>';
  }
  function lobby() {
    return '<div class="lobby"><h2 style="margin-bottom:6px;">Entrevista de supervisor</h2>'
      + '<p style="font-weight:700;margin:0 0 8px;">' + esc(ROLE) + '</p>'
      + '<p style="color:#52476B;margin-bottom:14px;">' + P.length + ' personas · cada una se presenta y espera · cinco preguntas fijas</p>'
      + '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px;">' + P.map(function (p) {
        return '<div style="text-align:center;width:120px;"><div style="width:62px;height:62px;border-radius:50%;margin:0 auto 6px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;background:linear-gradient(135deg,' + p.c[0] + ',' + p.c[1] + ')">' + esc(p.f.charAt(0)) + '</div><b>' + esc(p.f) + '</b><div style="font-size:11px;color:#8B82A3;">' + esc(p.r) + '<br>' + esc(p.voiceAccent) + '</div></div>';
      }).join('') + '</div>'
      + '<p style="margin:12px 0;color:#52476B;">El panel pregunta y espera. La nota sale de lo que dijiste, con la frase que sostiene cada punto. El inglés queda aparte.</p>'
      + '<button class="btn" type="button" id="star-join">Entrar</button></div>';
  }
  function call() {
    var seats = [];
    for (var i = 0; i < P.length; i++) seats.push(i);
    return '<div class="wrap"><div><div class="stage"><div class="sbar"><div>' + esc(ROLE) + '</div><div id="star-clock">' + clock() + '</div><div>Pregunta ' + Math.min(qi + 1, N) + ' de ' + N + '</div></div>'
      + '<div class="grid">' + seats.map(tile).join('') + '</div>'
      + '<div class="cap" id="star-cap">' + CAP + '</div>'
      + '<div class="ctl2"><button class="cb" type="button" id="star-answer" ' + ((SPK > -1 || ANS || saying) ? 'disabled' : '') + '>Responder</button>'
      + '<button class="cb red" type="button" id="star-leave">Salir</button></div></div></div>' + side() + '</div>';
  }
  function side() {
    if (ANS) {
      return '<div class="side"><div style="font-size:11px;font-weight:800;color:#8B82A3;">TU RESPUESTA</div>'
        + '<p style="font-size:13px;margin:8px 0;">Mantené el micrófono y hablá. Lo que quede escrito es lo que se califica.</p>'
        + '<textarea id="star-ans" placeholder="La transcripción aparece aquí"></textarea>'
        + '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">'
        + '<button class="btn" type="button" id="star-mic">Mantener para hablar</button>'
        + '<button class="btn" type="button" id="star-done">Terminar respuesta</button></div></div>';
    }
    return '<div class="side"><div style="font-size:11px;font-weight:800;color:#8B82A3;">TU TURNO</div>'
      + '<p style="font-size:13px;margin:8px 0;">Escuchá la pregunta. Cuando terminen, apretá Responder.</p>'
      + '<p style="font-size:12px;color:#8B82A3;margin-top:8px;">Respondidas ' + LOG.length + ' de ' + N + '</p></div>';
  }
  function clock() { return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function sheetHtml() {
    if (ERR) {
      return '<div class="lobby"><h2>La nota no salió</h2><p style="color:#52476B;">' + esc(ERR) + '</p>'
        + '<button class="btn" type="button" id="star-retry">Volver a calificar</button></div>';
    }
    if (!SHEET) {
      return '<div class="lobby"><h2>Claude está calificando la entrevista</h2><p style="color:#52476B;">Cada punto tiene que citar una frase de lo que dijiste.</p></div>';
    }
    var s = SHEET;
    var head = s.advance ? 'Avanza' : 'No avanza';
    var body = s.questions.map(function (q, i) {
      var bits = ['situation', 'task', 'action', 'result', 'fit'].map(function (key) {
        var part = q.parts[key] || { points: 0, quote: '' };
        return '<div class="pt"><b>' + PART_NAME[key] + ' ' + part.points + '/2.</b> ' + (part.quote ? esc(part.quote) : 'Sin frase, 0.') + '</div>';
      }).join('');
      var flags = (q.flags || []).map(function (f) { return FLAG_NAME[f.code] || f.code; });
      return '<div class="q"><b>' + (i + 1) + '. ' + esc(q.question) + '</b>'
        + '<div class="pt">' + q.total + '/10' + (flags.length ? ' · bajó a la mitad' : '') + '</div>'
        + bits
        + (flags.length ? '<div class="pt">' + esc(flags.join(' · ')) + '</div>' : '')
        + '</div>';
    }).join('');
    var en = s.english || {};
    return '<div class="lobby"><h2>' + head + '</h2><p style="font-size:28px;font-weight:800;margin:6px 0;">' + s.total + ' / ' + s.max + '</p>'
      + '<p style="color:#52476B;margin:0 0 8px;">Ninguna pregunta bajo 6, y por lo menos tres en 8. El inglés no entra en el 50.</p>'
      + body
      + '<div class="q"><b>Inglés</b>'
      + '<div class="pt">' + esc(en.clarity || '') + '</div>'
      + '<div class="pt">' + esc(en.grammar || '') + '</div>'
      + '<div class="pt">' + esc(en.follow || '') + '</div></div>'
      + '<button class="btn" style="margin-top:16px" type="button" id="star-again">Nueva entrevista</button></div>';
  }
  function draw() {
    if (!root) return;
    var kept = $('star-ans') ? $('star-ans').value : null;
    root.innerHTML = PH === 'lobby' ? lobby() : (PH === 'call' ? call() : sheetHtml());
    if (kept != null && $('star-ans')) $('star-ans').value = kept;
    bind();
  }
  function bind() {
    var join = $('star-join');
    if (join) join.onclick = startCall;
    var answer = $('star-answer');
    if (answer) answer.onclick = function () { ANS = true; CAP = '<b>Vos</b> estás hablando.'; draw(); };
    var leave = $('star-leave');
    if (leave) leave.onclick = leaveCall;
    var again = $('star-again');
    if (again) again.onclick = function () { open(); };
    var retry = $('star-retry');
    if (retry) retry.onclick = grade;
    var done = $('star-done');
    if (done) done.onclick = finishAnswer;
    var mic = $('star-mic');
    if (mic && typeof PttMic !== 'undefined') {
      PttMic.bind({
        btn: mic,
        lang: 'en-US',
        sttTutor: 'nexora',
        canStart: function () { return true; },
        onSend: function (text) {
          var area = $('star-ans');
          if (!area || !text) return;
          area.value = (area.value + ' ' + text).trim();
        }
      });
    }
  }
  var clipAudio = null;
  function stopClip() {
    if (!clipAudio) return;
    try { clipAudio.pause(); } catch (e) {}
    clipAudio = null;
  }
  function playClip(text, voiceId, done) {
    stopClip();
    var finished = false;
    function end() {
      if (finished) return;
      finished = true;
      done();
    }
    fetch(backend() + '/demo/nexora-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text, voiceId: voiceId })
    }).then(function (r) {
      if (!r.ok) throw new Error('voice');
      return r.blob();
    }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var audio = new Audio(url);
      clipAudio = audio;
      audio.onended = function () { URL.revokeObjectURL(url); if (clipAudio === audio) clipAudio = null; end(); };
      audio.onerror = function () { URL.revokeObjectURL(url); end(); };
      var played = audio.play();
      if (played && played.catch) played.catch(function () { end(); });
    }).catch(function () { end(); });
  }
  function say(i, text, cb) {
    saying = true;
    SPK = i;
    CAP = '<b>' + esc(P[i].name) + ':</b> ' + esc(text);
    ANS = false;
    draw();
    var next = function () { saying = false; SPK = -1; draw(); if (cb) cb(); };
    playClip(text, P[i].voiceId, next);
  }
  function seq(lines, cb) {
    if (!lines.length) { if (cb) cb(); return; }
    var row = lines.shift();
    say(row[0], row[1], function () { seq(lines, cb); });
  }
  function startCall() {
    PH = 'call';
    sec = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      sec++;
      var el = $('star-clock');
      if (el) el.textContent = clock();
    }, 1000);
    if (window._nx) { _nx.active = true; _nx.callStart = Date.now(); }
    var lines = [];
    P.forEach(function (p, i) { lines.push([i, introLine(p)]); });
    lines.push([0, QUESTIONS[0]]);
    seq(lines, function () { CAP = '<b>Tu turno.</b> Apretá Responder y hablá.'; draw(); });
  }
  function finishAnswer() {
    var box = $('star-ans');
    var text = box ? box.value.trim() : '';
    if (!text) return;
    CUR.push(text);
    ANS = false;
    var all = CUR.join(' ');
    var follow = att < 1 ? gap(all) : '';
    var who = qi % P.length;
    if (follow) {
      att = 1;
      say(who, follow, function () { CAP = '<b>Tu turno.</b> Respondé la repregunta.'; draw(); });
      return;
    }
    LOG.push({ who: P[who].name, q: QUESTIONS[qi], ans: CUR.slice() });
    qi++;
    att = 0;
    CUR = [];
    if (qi >= N) {
      say(0, 'That was my last question. Thank you for your time.', function () { grade(); });
      return;
    }
    say(who, 'Thank you.', function () {
      say(qi % P.length, QUESTIONS[qi], function () { CAP = '<b>Tu turno.</b> Apretá Responder y hablá.'; draw(); });
    });
  }
  function answers() {
    var list = LOG.map(function (row) { return row.ans.join(' '); });
    while (list.length < N) list.push('');
    return list.slice(0, N);
  }
  function grade() {
    if (timer) clearInterval(timer);
    timer = null;
    if (typeof nexoraHardCancelSpeech === 'function') nexoraHardCancelSpeech();
    stopClip();
    if (window._nx) _nx.active = false;
    ERR = '';
    SHEET = null;
    PH = 'grade';
    draw();
    var sent = answers();
    if (!sent.some(function (a) { return String(a || '').trim(); })) {
      ERR = 'No hay respuesta para calificar.';
      draw();
      return;
    }
    fetch(backend() + '/demo/nexora-star', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: sent })
    }).then(function (r) {
      return r.text().then(function (text) {
        var data = {};
        try { data = JSON.parse(text); } catch (e) { data = {}; }
        if (!r.ok) throw new Error((data && data.message) || 'Claude no calificó la entrevista');
        if (!data.sheet || !data.sheet.questions) throw new Error('Claude no devolvió la nota');
        return data.sheet;
      });
    }).then(function (sheet) {
      SHEET = sheet;
      draw();
    }).catch(function (err) {
      ERR = (err && err.message) || 'Claude no calificó la entrevista';
      draw();
    });
  }
  function leaveCall() {
    if (LOG.length || CUR.length) {
      if (CUR.length && qi < N) LOG.push({ who: P[qi % P.length].name, q: QUESTIONS[qi], ans: CUR.slice() });
      grade();
      return;
    }
    if (timer) clearInterval(timer);
    timer = null;
    if (typeof nexoraHardCancelSpeech === 'function') nexoraHardCancelSpeech();
    stopClip();
    if (window._nx) _nx.active = false;
    PH = 'lobby';
    draw();
  }
  function setup() {
    P = drawPanel();
    PH = 'lobby';
    qi = 0; att = 0; CUR = []; LOG = []; SPK = -1; CAP = ''; ANS = false; saying = false;
    SHEET = null; ERR = '';
  }
  function open() {
    ensureCss();
    root = $('star-panel');
    if (!root) return;
    setup();
    var iv = $('interview-screen');
    if (iv) iv.style.display = 'none';
    var skin = $('nx-approved-skin');
    if (skin) skin.style.display = 'none';
    root.style.display = 'block';
    root.style.zIndex = '100003';
    draw();
  }

  document.addEventListener('DOMContentLoaded', function () {
    try {
      if (new URLSearchParams(location.search).get('nxstar') === '1') open();
    } catch (e) {}
  });

  return { open: open, drawPanel: drawPanel, voiceMatches: voiceMatches, questions: QUESTIONS };
})();
