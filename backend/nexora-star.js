/**
 * Locked customer-service supervisor interview.
 * The five questions stay. Claude cites a line for every point.
 * The server drops any point that has no quote in the answer.
 */
const QUESTIONS = [
  { id: 'angry', question: 'Tell me about a time you handled an angry customer.' },
  { id: 'miss', question: 'Tell me about a time you missed a target. What happened?' },
  { id: 'shift', question: 'Tell me about a shift when everything went wrong at once. What did you do?' },
  { id: 'policy', question: 'Tell me about a time you had to choose between the customer and company policy.' },
  { id: 'number', question: 'Tell me about a result you delivered, and the number that proves it.' }
];

const PARTS = ['situation', 'task', 'action', 'result', 'fit'];
const FLAGS = ['untied', 'repeat', 'timeline', 'blame'];

function norm(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function quoteOk(quote, answer) {
  const q = norm(quote);
  if (q.length < 3) return false;
  return norm(answer).indexOf(q) >= 0;
}

function pointsOf(part) {
  const n = Math.round(Number(part && part.points));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(2, n));
}

function apply(raw, answers) {
  const srcQuestions = Array.isArray(raw && raw.questions) ? raw.questions : [];
  const questions = QUESTIONS.map((q, i) => {
    const src = srcQuestions[i] || {};
    const answer = String((answers && answers[i]) || '');
    const parts = {};
    let total = 0;
    PARTS.forEach((key) => {
      const part = src[key] || {};
      let points = pointsOf(part);
      const quote = String(part.quote || '').trim();
      if (points > 0 && !quoteOk(quote, answer)) points = 0;
      parts[key] = { points, quote: points > 0 ? quote : '' };
      total += points;
    });
    const flags = [];
    const seen = {};
    const list = Array.isArray(src.flags) ? src.flags : [];
    list.forEach((flag) => {
      const code = String(flag && flag.code || '');
      const quote = String(flag && flag.quote || '').trim();
      if (!FLAGS.includes(code) || seen[code]) return;
      if (!quoteOk(quote, answer)) return;
      seen[code] = 1;
      flags.push({ code, quote });
    });
    if (flags.length) total = Math.floor(total / 2);
    return { id: q.id, question: q.question, total, parts, flags };
  });
  const englishSrc = (raw && raw.english) || {};
  const english = {
    clarity: String(englishSrc.clarity || '').slice(0, 280),
    grammar: String(englishSrc.grammar || '').slice(0, 280),
    follow: String(englishSrc.follow || '').slice(0, 280)
  };
  const total = questions.reduce((sum, q) => sum + q.total, 0);
  const advance = questions.every((q) => q.total >= 6) && questions.filter((q) => q.total >= 8).length >= 3;
  return { total, max: 50, advance, questions, english };
}

function prompt(answers) {
  const blocks = QUESTIONS.map((q, i) => {
    return (i + 1) + '. ' + q.question + '\nANSWER:\n' + (String(answers[i] || '').trim() || '(no answer)');
  }).join('\n\n');
  return `You are scoring one customer-service supervisor interview.
Score only what the answer says. Do not invent a better story.
Each part is 0, 1, or 2:
- situation: 2 = time, place, and what was happening. 1 = a place or a time, not both. 0 = no scene.
- task: 2 = their own responsibility is stated. 1 = a goal is stated, but it is not theirs. 0 = no responsibility.
- action: 2 = their steps, in order, including a decision they made. 1 = one action of theirs. 0 = "we" did it, or no step.
- result: 2 = a number tied to what they did. 1 = an ending with no number. 0 = no ending.
- fit: 2 = the story answers this question. 1 = it answers a neighboring question. 0 = it does not answer it.
Every point above 0 needs a quote copied exactly from that answer. No quote, no point.
Flags, only with a quote from that same answer:
- untied: the number does not come from what they did.
- repeat: this is the same story used for another question.
- timeline: the time does not close.
- blame: they blame someone else and do not say what they did.
English is a comment. It is not a score. Do not add points for grammar or linkers.

${blocks}

Reply with one JSON object and nothing else:
{"questions":[{"situation":{"points":0,"quote":""},"task":{"points":0,"quote":""},"action":{"points":0,"quote":""},"result":{"points":0,"quote":""},"fit":{"points":0,"quote":""},"flags":[{"code":"blame","quote":""}]}],"english":{"clarity":"","grammar":"","follow":""}}
questions must have 5 items, in the same order.`;
}

const hits = new Map();
function allowed(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.length >= 30) return false;
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

function jsonFrom(text) {
  const raw = String(text || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('Claude did not return the score');
  return JSON.parse(raw.slice(start, end + 1));
}

function register(app, deps) {
  const claudeCall = deps.claudeCall;
  const getClientIp = deps.getClientIp;
  app.post('/demo/nexora-star', async (req, res) => {
    try {
      if (!process.env.ANTHROPIC_API_KEY) {
        return res.status(503).json({ error: 'claude_unavailable', message: 'Claude is not configured on this server.' });
      }
      const ip = getClientIp(req);
      if (!allowed(ip)) {
        return res.status(429).json({ error: 'limit', message: 'Too many interviews this hour.' });
      }
      const incoming = Array.isArray(req.body && req.body.answers) ? req.body.answers : [];
      const answers = QUESTIONS.map((_, i) => String(incoming[i] || '').slice(0, 4000));
      if (!answers.some((a) => a.trim())) {
        return res.status(400).json({ error: 'empty', message: 'There is no answer to score.' });
      }
      const data = await claudeCall({
        model: 'claude-sonnet-4-6',
        max_tokens: 2200,
        system: 'You score a supervisor interview. Reply with one JSON object and nothing else. No markdown.',
        messages: [{ role: 'user', content: prompt(answers) }]
      });
      const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
      const sheet = apply(jsonFrom(text), answers);
      return res.json({ sheet, model: 'claude' });
    } catch (err) {
      console.error('Nexora star error:', err.message);
      return res.status(502).json({ error: 'claude_failed', message: err.message || 'Claude did not return the score.' });
    }
  });
}

module.exports = { QUESTIONS, apply, register };
