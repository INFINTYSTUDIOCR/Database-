/**
 * STAR panel video interview.
 * Four interviewers, mixed accents. Each person's name, gender, and voice are the same origin.
 */
var NexoraStarPanel = (function () {
  'use strict';

  var CAST = [
    { eth: 'american', gender: 'male', accent: 'American Male', voiceId: 'bfGb7JTLUnZebZRiFYyq', first: ['James', 'Michael', 'Robert', 'Brian', 'Kevin'], last: ['Thompson', 'Johnson', 'Williams', 'Davis'] },
    { eth: 'american', gender: 'female', accent: 'American Female', voiceId: 'r1KmysJdVYZjJCm4mL3b', first: ['Sarah', 'Jennifer', 'Margaret', 'Amanda', 'Patricia'], last: ['Thompson', 'Johnson', 'Williams', 'Davis'] },
    { eth: 'british', gender: 'male', accent: 'British Male', voiceId: 'eVKQybPTL0poBPxBa8L6', first: ['Oliver', 'Harry', 'George', 'Jack', 'Thomas'], last: ['Clarke', 'Davies', 'Wright', 'Morgan'] },
    { eth: 'british', gender: 'female', accent: 'British Female', voiceId: 'KeMlo4IJd6GMKdqA5lLY', first: ['Olivia', 'Charlotte', 'Sophie', 'Grace'], last: ['Clarke', 'Davies', 'Wright', 'Evans'] },
    { eth: 'indian', gender: 'male', accent: 'Indian Male', voiceId: '8WqHCYyrnUqoK70Px5EJ', first: ['Raj', 'Arjun', 'Vikram'], last: ['Patel', 'Sharma', 'Singh', 'Nair'] },
    { eth: 'indian', gender: 'female', accent: 'Indian Female', voiceId: 'NyZqLdjqUb8SpOUKIlWT', first: ['Priya', 'Ananya', 'Neha', 'Deepa'], last: ['Patel', 'Sharma', 'Singh', 'Nair'] },
    { eth: 'german', gender: 'male', accent: 'German Male', voiceId: 'b4XCIIupgo5eH7TxhBNk', first: ['Hans', 'Klaus'], last: ['Mueller', 'Schmidt', 'Fischer', 'Weber'] },
    { eth: 'german', gender: 'female', accent: 'German Female', voiceId: 'ztyYYqlYMny7nllhThgo', first: ['Anna', 'Greta', 'Lena'], last: ['Mueller', 'Schmidt', 'Fischer', 'Weber'] },
    { eth: 'russian', gender: 'male', accent: 'Russian Male', voiceId: 'Xh5OictnmgRO4dff7pLm', first: ['Dmitri', 'Ivan'], last: ['Petrov', 'Ivanov', 'Volkov', 'Smirnov'] },
    { eth: 'russian', gender: 'female', accent: 'Russian Female', voiceId: 'J60xcCIM7ET7HMi7hMZu', first: ['Natasha', 'Olga', 'Irina', 'Katya', 'Anya'], last: ['Petrov', 'Ivanov', 'Volkov', 'Smirnov'] },
    { eth: 'chinese', gender: 'male', accent: 'Chinese Male', voiceId: 'NIkIuJZ8oQMuKZqwKtnm', first: ['Wei', 'Jun'], last: ['Chen', 'Wang', 'Liu', 'Zhang'] },
    { eth: 'chinese', gender: 'female', accent: 'Chinese Female', voiceId: '1a0nAYA3FcNQcMMfbddY', first: ['Mei', 'Yan'], last: ['Chen', 'Wang', 'Liu', 'Zhang'] },
    { eth: 'latino', gender: 'male', accent: 'Latino Male', voiceId: 'IP2syKL31S2JthzSSfZH', first: ['Carlos', 'Miguel', 'Diego', 'Luis', 'Andres'], last: ['Torres', 'Rodriguez', 'Martinez', 'Garcia'] },
    { eth: 'latino', gender: 'female', accent: 'Latina Female', voiceId: 'k6aNMn2EN3T8vpJSBhQw', first: ['Sofia', 'Maria', 'Camila', 'Lucia', 'Valentina'], last: ['Torres', 'Rodriguez', 'Martinez', 'Garcia'] }
  ];

  var MALE_VOICE = { bfGb7JTLUnZebZRiFYyq: 1, eVKQybPTL0poBPxBa8L6: 1, '8WqHCYyrnUqoK70Px5EJ': 1, b4XCIIupgo5eH7TxhBNk: 1, Xh5OictnmgRO4dff7pLm: 1, NIkIuJZ8oQMuKZqwKtnm: 1, IP2syKL31S2JthzSSfZH: 1 };
  var FEMALE_VOICE = { r1KmysJdVYZjJCm4mL3b: 1, NoOVOzCQFLOvtsMoNcdT: 1, KeMlo4IJd6GMKdqA5lLY: 1, NyZqLdjqUb8SpOUKIlWT: 1, ztyYYqlYMny7nllhThgo: 1, J60xcCIM7ET7HMi7hMZu: 1, '1a0nAYA3FcNQcMMfbddY': 1, k6aNMn2EN3T8vpJSBhQw: 1 };
  var ROLES = ['Hiring Manager', 'Operations Director', 'HR Business Partner', 'Team Lead', 'Quality Manager', 'Head of Training', 'Senior Supervisor', 'Talent Acquisition Lead'];
  var COS = ['Meridian BPO', 'Northbridge Contact Solutions', 'Alderwood Customer Care', 'Brightline Services', 'Summit Edge Contact Center'];
  var POS = ['Customer Service Supervisor', 'Quality Assurance Analyst', 'Team Lead, Customer Care', 'Training Specialist', 'Senior Sales Agent', 'Escalations Specialist'];
  var PAL = [['#312E81', '#7C3AED'], ['#065F46', '#10B981'], ['#9D174D', '#EC4899'], ['#92400E', '#F59E0B'], ['#0E7490', '#22D3EE'], ['#1E3A8A', '#3B82F6'], ['#7F1D1D', '#F87171']];
  var BANK = [
    ['Conflict handling', ['Tell me about a time you handled an angry customer.', 'Describe a situation where a customer was very upset. What did you do?']],
    ['Ownership', ['Describe a time you missed a target. What happened?', 'Give me an example of a mistake you made at work and what you did about it.']],
    ['Influence', ['Tell me about a time you disagreed with your supervisor.', 'Describe a moment when you had to convince someone to change their mind.']],
    ['Leadership', ['Tell me about a time you coached a coworker who was struggling.', 'Give me an example of when you took the lead without being asked.']],
    ['Pressure', ['Describe a time you worked under heavy pressure. How did you handle it?', 'Give me an example of a tight deadline you had to meet.']],
    ['Initiative', ['Tell me about a process you improved.', 'Describe a time you saw a problem nobody else noticed and acted on it.']],
    ['Teamwork', ['Tell me about a conflict inside your team and how you solved it.', 'Give me an example of a project where collaboration made the difference.']],
    ['Judgment', ['Describe a decision you made with incomplete information.', 'Tell me about a time you had to choose between the customer and company policy.']],
    ['Learning', ['Tell me about a time you had to learn something new very quickly.', 'Describe a time you received tough feedback. What did you do with it?']],
    ['Adaptability', ['Describe a time when the rules or tools changed suddenly. How did you adapt?', 'Give me an example of a change at work that you did not like and how you handled it.']],
    ['Communication', ['Tell me about a time you had to explain something complicated to a customer.', 'Give me an example of delivering bad news to someone.']],
    ['Results', ['Describe a time you exceeded expectations with numbers to prove it.', 'Give me an example of when your work clearly improved a metric.']]
  ];
  var CLOSE = ['Last one. Why should we hire you over the other candidates?', 'To close, tell me why this role and why now?', 'One last question. Where do you see yourself adding value in the first 90 days?'];
  var GREET = ['Hi, welcome, and thanks for joining us today.', 'Hello and welcome. We appreciate you being here.', 'Hi there, thanks for joining. We have been looking forward to this conversation.'];
  var PROBES = {
    ST: ['Take me back for a second. What was the situation, and what exactly was your responsibility?', 'Set the scene for me: where were you, and what was expected of you?'],
    ACT: ['I hear a lot of "we". What did YOU specifically do?', 'What was your personal contribution, step by step?'],
    RES: ['And what was the measurable result? Give me a number.', 'What happened in the end? How did you measure the outcome?']
  };
  var LKL = ['because of that', 'as a result', 'that led to', 'which meant', 'on top of that', 'at the same time', 'for this reason', 'after that', 'in the end', 'for example', 'in addition', 'even though', 'so that', 'however', 'therefore', 'meanwhile', 'afterwards', 'although', 'specifically', 'because', 'finally', 'instead', 'then', 'first', 'while', 'since', 'once', 'also', 'but', 'so'];
  var LK = { S: ['It all started when…', 'The situation was…'], T: ['My responsibility was…', 'The goal was…'], A: ['So what I did was…', 'First… then… finally…'], R: ['As a result…', 'That led to…'] };
  var RX = {
    S: /\b(when|last year|last month|last quarter|during|at my|in my previous|was working|one day|there was|situation|customer was|a few months ago|started)\b/i,
    T: /\b(my goal|my task|i was responsible|i had to|i needed to|i was asked|responsible for|target|had to|my responsibility)\b/i,
    A: /\bI (decided|called|listened|apologized|escalated|created|explained|reviewed|asked|showed|talked|built|offered|checked|proposed|worked|took|started|made|did|assigned|moved|taught|tested|noticed)\b/i,
    R: /\d+\s?%|\b\d+\b|as a result|the result|reduced|increased|improved|went from|dropped|saved|fell|rose/i
  };

  var P = [], Q = [], N = 0, CO = '', POSN = '', PH = 'lobby', qi = 0, att = 0, CUR = [], LOG = [], SPK = -1, CAP = '', ANS = false, sec = 0, timer = null, saying = false;
  var root = null;

  function rnd(list) { return list[Math.floor(Math.random() * list.length)]; }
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
    var first = rnd(row.first);
    var last = rnd(row.last);
    return {
      firstName: first, lastName: last, name: first + ' ' + last, f: first,
      gender: row.gender, ethnicity: row.eth, voiceId: row.voiceId, voiceAccent: row.accent,
      voiceLocked: true, first: row.first, r: rnd(ROLES)
    };
  }
  function drawPanel() {
    var eths = shuffle(['american', 'british', 'indian', 'german', 'russian', 'chinese', 'latino']).slice(0, 4);
    var genders = shuffle(['male', 'female', 'male', 'female']);
    var panel = [];
    eths.forEach(function (eth, i) {
      var row = null;
      CAST.forEach(function (item) { if (!row && item.eth === eth && item.gender === genders[i]) row = item; });
      if (!row) CAST.forEach(function (item) { if (!row && item.eth === eth) row = item; });
      var person = personFrom(row);
      if (!voiceMatches(person)) throw new Error('STAR voice mismatch: ' + person.name);
      person.c = PAL[i % PAL.length];
      panel.push(person);
    });
    var accents = {};
    panel.forEach(function (p) { accents[p.ethnicity] = 1; });
    if (Object.keys(accents).length !== 4) throw new Error('STAR panel accents collapsed');
    return panel;
  }

  function cov(t) { return { S: RX.S.test(t), T: RX.T.test(t), A: (t.match(/\bI\b/g) || []).length >= 2 && RX.A.test(t), R: RX.R.test(t) }; }
  function met(t) { var w = (t.trim().match(/\S+/g) || []).length; return { w: w, i: (t.match(/\bI\b/g) || []).length, we: (t.match(/\b(we|our|us)\b/gi) || []).length, n: (t.match(/\d+/g) || []).length }; }
  function lks(t) {
    var re = new RegExp('\\b(' + LKL.join('|') + ')\\b', 'gi');
    var m = t.match(re) || [], o = {};
    m.forEach(function (x) { o[x.toLowerCase()] = 1; });
    return Object.keys(o);
  }
  function probe(c, m) {
    if (!c.S || !c.T) return rnd(PROBES.ST);
    if (!c.A || m.we > m.i) return rnd(PROBES.ACT);
    if (!c.R) return rnd(PROBES.RES);
    return null;
  }

  function $(id) { return document.getElementById(id); }
  function ensureCss() {
    if (document.getElementById('star-panel-css')) return;
    var s = document.createElement('style');
    s.id = 'star-panel-css';
    s.textContent = '#star-panel{font-family:Inter,system-ui,sans-serif;color:#1B1230}'
      + '#star-panel .lobby{max-width:820px;margin:28px auto;background:#fff;border:1px solid #E5E0F0;border-radius:22px;padding:28px}'
      + '#star-panel .ck{display:flex;gap:10px;align-items:center;font-size:13.5px;margin:8px 0;font-weight:600}'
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
      + '#star-panel textarea{width:100%;min-height:110px;border:1.5px solid #E5E0F0;border-radius:12px;padding:10px;font:inherit}'
      + '#star-panel .coach{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}'
      + '#star-panel .sx{border:2px solid #E5E0F0;border-radius:12px;text-align:center;padding:8px 4px}'
      + '#star-panel .sx.on{border-color:#16A34A;background:#F0FDF4}'
      + '#star-panel .sx.miss{border-color:#FCA5A5;background:#FEF2F2}'
      + '#star-panel .btn{border:0;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer;background:#5B0FA8;color:#fff}'
      + '#star-panel .btn.out{background:#fff;color:#5B0FA8;border:1.5px solid #E5E0F0}'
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
  function meters(text) {
    var c = cov(text || '');
    return ['S', 'T', 'A', 'R'].map(function (k, i) {
      var name = ['Situation', 'Task', 'Action', 'Result'][i];
      var cls = !String(text || '').trim() ? '' : (c[k] ? 'on' : 'miss');
      return '<div class="sx ' + cls + '"><b>' + k + '</b><div style="font-size:10px;font-weight:700;">' + name + '</div></div>';
    }).join('');
  }
  function hint(text) {
    var c = cov(text || '');
    var nx = ['S', 'T', 'A', 'R'].filter(function (k) { return !c[k]; })[0];
    if (!nx) return '<div style="margin-top:8px;color:#16A34A;font-size:12px;font-weight:700;">STAR is complete. Close the story.</div>';
    var label = { S: 'Situation', T: 'Task', A: 'Action', R: 'Result' }[nx];
    return '<div style="margin-top:8px;font-size:12px;font-weight:700;color:#8B82A3;">Next: ' + label + '</div>'
      + LK[nx].map(function (line) { return '<button class="btn out" style="margin:6px 6px 0 0" type="button" data-ins="' + esc(line) + '">' + esc(line) + '</button>'; }).join('');
  }
  function side() {
    if (ANS) {
      return '<div class="side"><div style="font-size:11px;font-weight:800;color:#8B82A3;">YOUR ANSWER</div>'
        + '<p style="font-size:13px;margin:8px 0;">Hold the mic and speak, or type. Situation, Task, Action, Result.</p>'
        + '<textarea id="star-ans" placeholder="Your answer"></textarea>'
        + '<div class="coach" id="star-meters">' + meters('') + '</div><div id="star-hint">' + hint('') + '</div>'
        + '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">'
        + '<button class="btn" type="button" id="star-mic">Hold to speak</button>'
        + '<button class="btn" type="button" id="star-done">Finish answer</button></div></div>';
    }
    return '<div class="side"><div style="font-size:11px;font-weight:800;color:#8B82A3;">YOUR TURN</div>'
      + '<p style="font-size:13px;margin:8px 0;">Listen to the panel. When they finish, press Answer and tell a STAR story.</p>'
      + '<div class="coach">' + meters('') + '</div>'
      + '<p style="font-size:12px;color:#8B82A3;margin-top:8px;">Answered ' + LOG.length + ' of ' + N + '</p></div>';
  }
  function lobby() {
    return '<div class="lobby"><h2 style="margin-bottom:6px;">Panel interview · ' + esc(POSN) + '</h2>'
      + '<p style="color:#52476B;margin-bottom:14px;">' + esc(CO) + ' · video call · 4 interviewers · each voice matches that person</p>'
      + '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px;">' + P.map(function (p) {
        return '<div style="text-align:center;width:120px;"><div style="width:62px;height:62px;border-radius:50%;margin:0 auto 6px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;background:linear-gradient(135deg,' + p.c[0] + ',' + p.c[1] + ')">' + esc(p.f.charAt(0)) + '</div><b>' + esc(p.f) + '</b><div style="font-size:11px;color:#8B82A3;">' + esc(p.r) + '<br>' + esc(p.voiceAccent) + '</div></div>';
      }).join('') + '</div>'
      + '<div class="ck">Microphone ready</div><div class="ck">Camera on</div><div class="ck">Recorded for evaluation</div>'
      + '<p style="margin:12px 0;color:#52476B;">They introduce themselves, then ask STAR questions. You answer with Situation, Task, Action, and Result.</p>'
      + '<button class="btn" type="button" id="star-join">Join interview</button></div>';
  }
  function call() {
    return '<div class="wrap"><div><div class="stage"><div class="sbar"><div>' + esc(CO) + ' · ' + esc(POSN) + '</div><div id="star-clock">' + clock() + '</div><div>Question ' + Math.min(qi + 1, N) + ' of ' + N + '</div></div>'
      + '<div class="grid">' + [0, 1, 2, 3].map(tile).join('') + '</div>'
      + '<div class="cap" id="star-cap">' + CAP + '</div>'
      + '<div class="ctl2"><button class="cb" type="button" id="star-answer" ' + ((SPK > -1 || ANS || saying) ? 'disabled' : '') + '>Answer</button>'
      + '<button class="cb red" type="button" id="star-leave">Leave</button></div></div></div>' + side() + '</div>';
  }
  function clock() { return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function result() {
    if (!LOG.length) return '<div class="lobby"><h2>Interview ended</h2><p>No answers yet.</p><button class="btn" type="button" id="star-again">New panel</button></div>';
    var n = LOG.length, cv = 0, all = '';
    LOG.forEach(function (row) {
      var t = row.ans.join(' ');
      all += ' ' + t;
      var c = cov(t);
      row.k = (c.S ? 1 : 0) + (c.T ? 1 : 0) + (c.A ? 1 : 0) + (c.R ? 1 : 0);
      cv += row.k;
      row.lk = lks(t);
    });
    var star = cv / (4 * n);
    var linkers = lks(all).length;
    var score = Math.round((star * 0.6 + Math.min(1, linkers / 8) * 0.4) * 100);
    return '<div class="lobby"><h2>Panel score ' + score + '</h2><p style="color:#52476B;margin:6px 0 12px;">STAR ' + Math.round(star * 100) + ' · linkers ' + linkers + ' · ' + esc(CO) + '</p>'
      + P.map(function (p) { return '<div style="margin:6px 0;font-size:13px;"><b>' + esc(p.name) + '</b> · ' + esc(p.voiceAccent) + '</div>'; }).join('')
      + LOG.map(function (row, i) { return '<div style="margin-top:12px;"><b>' + (i + 1) + '. ' + esc(row.who) + ':</b> ' + esc(row.q) + '<div>' + esc(row.ans.join(' ')) + '</div><div style="font-size:12px;color:#8B82A3;">STAR ' + row.k + '/4</div></div>'; }).join('')
      + '<button class="btn" style="margin-top:16px" type="button" id="star-again">New interview</button></div>';
  }
  function draw() {
    if (!root) return;
    var kept = $('star-ans') ? $('star-ans').value : null;
    root.innerHTML = PH === 'lobby' ? lobby() : (PH === 'call' ? call() : result());
    if (kept != null && $('star-ans')) $('star-ans').value = kept;
    bind();
  }
  function live() {
    var box = $('star-ans');
    var m = $('star-meters');
    var h = $('star-hint');
    if (!box) return;
    if (m) m.innerHTML = meters(box.value);
    if (h) h.innerHTML = hint(box.value);
  }
  function bind() {
    var join = $('star-join');
    if (join) join.onclick = startCall;
    var answer = $('star-answer');
    if (answer) answer.onclick = function () { ANS = true; CAP = '<b>You</b> are speaking.'; draw(); };
    var leave = $('star-leave');
    if (leave) leave.onclick = finish;
    var again = $('star-again');
    if (again) again.onclick = function () { open(window._nx && _nx.scenario); };
    var done = $('star-done');
    if (done) done.onclick = finishAnswer;
    var box = $('star-ans');
    if (box) box.oninput = live;
    root.querySelectorAll('[data-ins]').forEach(function (btn) {
      btn.onclick = function () {
        var area = $('star-ans');
        if (!area) return;
        area.value = (area.value + ' ' + btn.getAttribute('data-ins')).trim() + ' ';
        area.focus();
        live();
      };
    });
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
          live();
        }
      });
    }
  }
  function say(i, text, cb) {
    saying = true;
    SPK = i;
    CAP = '<b>' + esc(P[i].name) + ':</b> ' + esc(text);
    ANS = false;
    draw();
    var next = function () { saying = false; SPK = -1; draw(); if (cb) cb(); };
    if (typeof nexoraSpeakAs === 'function') nexoraSpeakAs(P[i], text, next);
    else setTimeout(next, 700);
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
    var lead = 0;
    var lines = [[lead, rnd(GREET) + ' I am ' + P[lead].name + ', ' + P[lead].r + ' at ' + CO + '.']];
    [1, 2, 3].forEach(function (i) { lines.push([i, 'Hello, I am ' + P[i].name + ', ' + P[i].r + '.']); });
    lines.push([lead, 'We have ' + N + ' questions. Answer with a real example: the situation, your task, what you did, and the result.']);
    lines.push([lead, Q[0].q]);
    seq(lines, function () { CAP = '<b>Your turn.</b> Press Answer and speak.'; draw(); });
  }
  function finishAnswer() {
    var box = $('star-ans');
    var text = box ? box.value.trim() : '';
    if (!text) return;
    CUR.push(text);
    ANS = false;
    var all = CUR.join(' ');
    var c = cov(all);
    var m = met(all);
    var follow = att < 2 ? probe(c, m) : null;
    var who = qi % 4;
    if (follow) {
      att++;
      say(who, follow, function () { CAP = '<b>Your turn.</b> Answer the follow-up.'; draw(); });
      return;
    }
    LOG.push({ who: P[who].name, q: Q[qi].q, ans: CUR.slice() });
    qi++;
    att = 0;
    CUR = [];
    if (qi >= N) {
      say(0, 'That was my last question. Thank you for your time. We will be in touch soon.', finish);
      return;
    }
    say(who, 'Thank you. I will hand the next question over.', function () {
      say(qi % 4, Q[qi].q, function () { CAP = '<b>Your turn.</b> Press Answer and speak.'; draw(); });
    });
  }
  function finish() {
    if (timer) clearInterval(timer);
    timer = null;
    if (typeof nexoraHardCancelSpeech === 'function') nexoraHardCancelSpeech();
    PH = 'done';
    if (window._nx) _nx.active = false;
    draw();
  }
  function setup(sc) {
    P = drawPanel();
    var focus = (sc && sc.starFocus) || [];
    var pool = shuffle(BANK);
    Q = focus.map(function (q) { return { tag: 'Assigned', q: q }; });
    pool.forEach(function (row) {
      if (Q.length >= 7) return;
      Q.push({ tag: row[0], q: rnd(row[1]) });
    });
    Q.push({ tag: 'Closing', q: rnd(CLOSE) });
    N = Q.length;
    var cfg = (typeof loadNexoraEngineConfig === 'function') ? loadNexoraEngineConfig() : null;
    CO = (sc && sc.company) || (cfg && cfg.industryLabel) || rnd(COS);
    POSN = (sc && (sc.role || sc.title)) || rnd(POS);
    PH = 'lobby';
    qi = 0; att = 0; CUR = []; LOG = []; SPK = -1; CAP = ''; ANS = false; saying = false;
  }
  function open(sc) {
    ensureCss();
    root = $('star-panel');
    if (!root) return;
    setup(sc || {});
    var iv = $('interview-screen');
    if (iv) iv.style.display = 'none';
    root.style.display = 'block';
    draw();
  }

  return { open: open, drawPanel: drawPanel, voiceMatches: voiceMatches };
})();
