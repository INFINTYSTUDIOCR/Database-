'use strict';

/**
 * Private pilot English exam for Josue Sanchez only.
 * Write → grammar → read the same text aloud → pass or no pass.
 */

const QUESTIONS = [
  {
    id: 'license',
    area: 'conocimiento',
    prompt: 'What kind of license or licenses do you have?',
    rubric: 'Knowledge: he names the license or licenses he holds and what they allow him to do. A convincing answer is specific, not "I have a license".'
  },
  {
    id: 'prepare',
    area: 'conocimiento',
    prompt: 'How do you prepare for a flight?',
    rubric: 'Knowledge: weather, NOTAMs, runway, fuel, alternate if needed, the aircraft, and whether he is fit to fly. Vague "I check the plane" is not convincing.'
  },
  {
    id: 'approach',
    area: 'conocimiento',
    prompt: 'Is there a specific airport approach that is difficult for operations? Why?',
    rubric: 'Knowledge: one real approach, and why it is hard (weather, terrain, the missed approach, or the minimums). He must give a reason.'
  },
  {
    id: 'autopilot',
    area: 'conocimiento',
    prompt: 'Why are pilots still required if the autopilot exists?',
    rubric: 'Knowledge: the pilot still monitors, decides, and speaks to ATC. The computer does not replace judgment. One concrete example makes it convincing.'
  },
  {
    id: 'stress',
    area: 'conocimiento',
    prompt: 'What is most stressful for a pilot during line operations, and how do you cope with it?',
    rubric: 'Knowledge: one real stress and what he does about it. Both parts are required.'
  },
  {
    id: 'atc-english',
    area: 'seguridad',
    prompt: 'What would you do if ATC does not understand the English you just said?',
    rubric: 'Security of communication: slower standard words, say again, spell if needed. If the radio has failed, he stays predictable. He does not switch the operation into Spanish.'
  },
  {
    id: 'sick',
    area: 'seguridad',
    prompt: 'A sick passenger must return to the departure airport. Write the radio call to ATC, then the announcement to the passengers.',
    rubric: 'Knowledge and security: the radio call states the problem and the request to return. The announcement tells passengers what is happening in calm English. No medical lecture.'
  },
  {
    id: 'object',
    area: 'seguridad',
    prompt: 'A suspicious object is found in the cabin in flight. Write the radio call you would make to ATC.',
    rubric: 'Security: a clear English radio call that reports the object and states the request or intention. Do not reward tactics, weapons, or how to handle an attack. The call itself is the task.'
  },
  {
    id: 'deviation',
    area: 'conocimiento',
    prompt: 'Ask your area controller for a deviation 15 miles to the east because of bad weather. Write the radio call.',
    rubric: 'Knowledge: callsign sense, the weather reason, the direction, and the distance. A convincing call can be read on a frequency.'
  },
  {
    id: 'goal',
    area: 'conocimiento',
    prompt: 'What is your goal as a pilot, and what is the future of your career?',
    rubric: 'A specific goal, not only "I want to fly". Convincing if he connects it to the work he does now.'
  }
];

function foldName(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isJosueSanchez(name) {
  const n = foldName(name);
  return n === 'josue sanchez' || n.startsWith('josue sanchez ');
}

function questionById(id) {
  return QUESTIONS.find((q) => q.id === String(id || '')) || null;
}

function publicQuestions() {
  return QUESTIONS.map((q) => ({ id: q.id, area: q.area, prompt: q.prompt }));
}

function clip(value, max) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function parseGrade(text) {
  const raw = String(text || '').trim().replace(/```json|```/g, '').trim();
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('bad_json');
  const data = JSON.parse(raw.slice(start, end + 1));
  const result = String(data.result || '').toUpperCase() === 'PASS' ? 'PASS' : 'NO PASS';
  return {
    result,
    pass: result === 'PASS',
    why: clip(data.why, 900),
    reading: clip(data.reading, 500),
    convincing: clip(data.convincing, 500),
    knowledge: clip(data.knowledge, 400),
    security: clip(data.security, 400),
    grammar: clip(data.grammar, 700)
  };
}

function grammarPrompt(question, written) {
  return `You are the examiner of a real pilot English exam. Grade Josue Sanchez's written answer before he reads it.
Question: ${question.prompt}
Area: ${question.area}
What a real examiner accepts: ${question.rubric}

His written answer:
${clip(written, 2500) || '(empty)'}

Two parts. Both must pass. If either fails, result is NO PASS.

ENGLISH
PASS only when the sentences are real English an examiner can follow without guessing. Grammar, word order, and vocabulary have to hold the meaning.
NO PASS if it is empty, mostly Spanish, broken into fragments, or the errors hide or change what he means. A right idea in English that does not hold is still NO PASS.

KNOWLEDGE
PASS only when the content is the answer a real examiner would accept: specific, complete, and operationally correct for this question.
NO PASS if it is vague, generic, incomplete, or wrong, even when the English is fluent. "I have a license", "I check the plane", or "I would tell ATC" without the required facts is NO PASS.
On a security question, knowledge is the transmission: the problem, the request, and words that could be read on a frequency. Do not reward attack tactics, weapons, or how to handle an attack.

result is PASS only when English passes AND knowledge passes.
why, in Spanish, names inglés, conocimiento, or both, and gives the decisive reason.
grammar describes the English. knowledge describes what was correct or missing. security describes the report when the area is seguridad; otherwise write "no aplica".
Do not rewrite his answer. Do not quote manuals.

Return ONLY JSON:
{"result":"NO PASS","why":"...","grammar":"...","knowledge":"...","security":"..."}`;
}

function readingPrompt(question, written, spoken) {
  return `You grade Josue Sanchez reading his own written answer in a real pilot English exam.
Question: ${question.prompt}
Area: ${question.area}
What a real examiner accepts: ${question.rubric}

Text he wrote:
${clip(written, 2500) || '(empty)'}

What the recording understood:
${clip(spoken, 2500) || '(empty)'}

English and knowledge must both pass, and they must be the same answer.

ENGLISH
He read that written text, not a different speech. The reading is followable English: complete enough, not a string of broken words. Broken delivery fails even if the idea is right.

KNOWLEDGE
The answer he read still has to be the one a real examiner accepts. Fluent reading of a vague, incomplete, or wrong answer is NO PASS.
Security is the transmission: problem and request, in words that could be said on a frequency. Do not reward attack tactics.

PASS only when he read what he wrote, the English of that reading holds, AND the knowledge holds.
NO PASS if any one of those fails. Say which: lectura distinta, inglés, conocimiento, or more than one.
why, in Spanish, is the decisive reason.
reading describes the English of the reading. convincing says whether the answer would pass a real examiner and why. knowledge and security say what was present or missing. Use "no aplica" when that area is not this question.

Return ONLY JSON:
{"result":"NO PASS","why":"...","reading":"...","convincing":"...","knowledge":"...","security":"..."}`;
}

function finalPrompt(items) {
  const lines = items.map((item, i) => {
    return `${i + 1}. ${item.prompt} [${item.area}]
Escrito: ${clip(item.written, 700) || '(vacío)'}
Leído: ${clip(item.spoken, 700) || '(no leyó)'}`;
  }).join('\n\n');
  return `You give Josue Sanchez one exam result: PASS or NO PASS.
This is a real exam. English and knowledge must both pass on every item.
PASS only if every answer below is real followable English, was read as the same text he wrote, and the content is what a real examiner would accept for that question.
One item that fails English, fails knowledge, or was not read makes the exam NO PASS. Fluent English with a wrong or vague answer fails. A right idea in broken English fails.
Explain in Spanish. If he passes, say that English and knowledge both held. If he does not, name each lost item and whether he lost inglés, conocimiento, or both. Do not soften a fail.

${lines}

Return ONLY JSON:
{"result":"NO PASS","why":"explicación completa"}`;
}

module.exports = {
  QUESTIONS,
  isJosueSanchez,
  questionById,
  publicQuestions,
  parseGrade,
  grammarPrompt,
  readingPrompt,
  finalPrompt
};
