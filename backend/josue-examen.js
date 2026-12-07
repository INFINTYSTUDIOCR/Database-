'use strict';

/**
 * Private pilot English exam for Josue Sanchez only.
 * Write → grammar → read the same text aloud → pass or no pass.
 */

const QUESTIONS = [
  { id: 'license', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'What kind of license or licenses do you have?', rubric: 'He names the certificate and what it allows him to do. "I have a license" with no privileges fails knowledge. This is the first question on the pilot exam sheet.' },
  { id: 'job', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Tell me about your job as a pilot. What do you do, and why does that work matter?', rubric: 'A real job, what he does on a flight, and one reason. A title with no work behind it fails.' },
  { id: 'aircraft', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'What type of aircraft do you fly, and where have you been flying lately?', rubric: 'The aircraft and a place or kind of operation. One without the other fails.' },
  { id: 'approach', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Name one airport approach that is difficult for operations and explain why.', rubric: 'One real approach plus a reason: weather, terrain, the missed approach, or the minimums. No reason fails.' },
  { id: 'likes', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'What do you like about being a pilot? Give an example.', rubric: 'A specific reason tied to an example from flying. "I like flying" alone fails.' },
  { id: 'skills', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'What skills make a person a good pilot? Explain one of them with an example.', rubric: 'At least two real skills, and one example of how a skill is used in the cockpit or on the radio. A list of adjectives fails.' },
  { id: 'autopilot', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Why are pilots still required if the autopilot exists?', rubric: 'The pilot still monitors, decides, and talks to ATC. One concrete case where the autopilot does not replace judgment. "The pilot is important" fails.' },
  { id: 'favorite', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Which airplane has been your best, or which one do you like most, and why?', rubric: 'One aircraft and an operational reason, not only "it is nice".' },
  { id: 'atc-problem', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Tell me about a communication problem you have had with air traffic control. What did you do?', rubric: 'A real problem and the action he took in English. A problem with no action fails.' },
  { id: 'haul', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Do you usually fly short or long haul, which do you prefer, and why?', rubric: 'He says which he flies, which he prefers, and a reason from the operation. Missing the reason fails.' },
  { id: 'training', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Tell me about your most recent training. What did you practice, and what was the point of it?', rubric: 'A recent training event, the task, and why it mattered. "I did training" fails.' },
  { id: 'stress', section: 'Handbook', area: 'conocimiento', source: 'Hoja de examen · Aviation Instructor\'s Handbook FAA-H-8083-9A', prompt: 'What is most stressful for a pilot during line operations, and how do you cope with it?', rubric: 'One real stress and a concrete way he handles it. Either part missing fails. This is judgment under pressure: the pilot, the aircraft, the weather, or the pressure to go.' },
  { id: 'abnormal', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'What abnormal condition do you encounter most in line operations? What do you see, what do you do, and what do you tell ATC?', rubric: 'What he sees, what he does, and what he says to ATC. Two of the three missing fails. Do not require a scripted emergency procedure.' },
  { id: 'emergency-heard', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · PARA PILOTOS', prompt: 'Tell me about an emergency you have heard about in your company or region. What happened, and what was the lesson?', rubric: 'A real event, what happened, and one lesson a pilot would keep. A movie story with no lesson fails.' },
  { id: 'atc-english', section: 'Hoja de examen', area: 'seguridad', source: 'Hoja de examen · PARA PILOTOS', prompt: 'ATC does not understand the English you just said. What do you do on the radio?', rubric: 'Slower standard English, say again, and spell if needed. If he treats it as a radio failure, he must stay on the last clearance and fly predictably. Switching the operation into Spanish fails.' },
  { id: 'sick', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'A sick passenger must return to the departure airport. Write the radio call to ATC, then the announcement to the passengers.', rubric: 'The call states the medical problem and the request to return. The announcement tells passengers what is happening in calm English. A call with no announcement, or an announcement with no call, fails.' },
  { id: 'deviation', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'Ask your area controller for a deviation 15 miles to the east because of bad weather. Write the radio call.', rubric: 'A call that can be read on a frequency: who he is, the weather reason, east, and 15 miles. Missing direction or distance fails.' },
  { id: 'prepare', section: 'Handbook', area: 'conocimiento', source: 'Hoja de examen · Aviation Instructor\'s Handbook FAA-H-8083-9A', prompt: 'How do you prepare for a flight?', rubric: 'Weather, NOTAMs, runway, fuel, an alternate when one is required, the aircraft, and whether he is fit. "I check the plane" alone fails.' },
  { id: 'goal', section: 'Hoja de examen', area: 'conocimiento', source: 'Hoja de examen · cierre', prompt: 'What is your goal as a pilot, and what is the future of your career?', rubric: 'A specific goal connected to the flying he does now. "I want to fly" fails.' },
  { id: 'cross-runway', section: 'Fraseología', area: 'seguridad', source: 'Cuaderno de fraseología', prompt: 'You need to cross the runway. Make the radio call.', rubric: 'A request to cross, with the runway identified if he has it. "I want to cross" with no request form fails.' },
  { id: 'time-check', section: 'Fraseología', area: 'seguridad', source: 'Cuaderno de fraseología', prompt: 'You need the exact time. Make the radio call.', rubric: 'He asks ATC for a time check. A statement of the clock with no request fails.' },
  { id: 'traffic-sight', section: 'Fraseología', area: 'seguridad', source: 'Cuaderno de fraseología', prompt: 'You have the traffic in sight. Make the radio call.', rubric: 'He reports the traffic in sight. Extra navigation requests are not required. Silence or "OK" fails.' },
  { id: 'visual', section: 'Fraseología', area: 'seguridad', source: 'Cuaderno de fraseología', prompt: 'You want a visual approach. Make the radio call.', rubric: 'A request for the visual approach. Saying he can see the airport, with no request, fails.' },

  { id: 'rating-required', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 61', prompt: 'When is an instrument rating required?', rubric: 'At least two of these: acting as PIC under IFR, flight in Class A, special VFR between sunset and sunrise. "When the weather is bad" alone fails.' },
  { id: 'experience', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 61.65', prompt: 'What experience is required for an instrument rating in an airplane?', rubric: '50 hours of cross-country PIC, 40 hours of actual or simulated instrument time, instrument instruction from an authorized instructor, and one IFR cross-country of 250 nautical miles with an approach at each airport and three kinds of approaches. Missing the 40 hours or the cross-country fails.' },
  { id: 'log-time', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 61.51', prompt: 'When may you log instrument time?', rubric: 'Only the time the aircraft is operated solely by reference to instruments, in actual or simulated instrument conditions. An instructor may log the time while giving instrument instruction in actual conditions. Logging every cloudy flight fails.' },
  { id: 'currency', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 61.57', prompt: 'What must you have done to be current to act as PIC under IFR, and what happens when that currency expires?', rubric: 'Within the six calendar months before the month of the flight: six instrument approaches, holding, and intercepting and tracking courses. The next six months may be completed with a safety pilot. After that, an instrument proficiency check. "I fly a lot" fails.' },
  { id: 'safety-pilot', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.109', prompt: 'Who may act as safety pilot while you practice instrument flying under the hood?', rubric: 'At least a private pilot, rated in the same category and class, with a current medical, an adequate view, and dual controls. "Another pilot" fails.' },
  { id: 'arrow', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.203', prompt: 'What documents must be on the aircraft before you fly?', rubric: 'Airworthiness certificate, registration, operating limitations, and weight and balance. A radio station license if the flight is international. Naming only the pilot certificate fails, because that document is on the pilot, not the aircraft.' },
  { id: 'imsafe', section: 'Handbook', area: 'conocimiento', source: 'Aviation Instructor\'s Handbook FAA-H-8083-9A', prompt: 'How do you decide that you are fit to fly before you accept the flight?', rubric: 'Illness, medication, stress, alcohol, fatigue, and emotion or food. He must treat this as a no-go check, not as a slogan. Naming two items and stopping fails.' },
  { id: 'ifr-equipment', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.205', prompt: 'What instruments and equipment does an airplane need for IFR, beyond a normal day VFR airplane?', rubric: 'Generator or alternator, radios for communication and navigation, attitude indicator, slip-skid indicator, a clock with seconds, a sensitive altimeter, rate-of-turn indicator, and a directional gyro. Three items or fewer fails.' },
  { id: 'inspections', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.411', prompt: 'Which inspections must be current before an IFR flight, and how often?', rubric: 'Annual inspection, altimeter and static system every 24 calendar months, transponder every 24 calendar months, ELT, and a VOR check every 30 days. The 100-hour inspection if the flight is for hire. Missing the pitot-static or the VOR check fails.' },
  { id: 'preflight-info', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.103', prompt: 'What information do you have to gather before an IFR flight?', rubric: 'Weather reports and forecasts, NOTAMs, known delays, runway lengths, alternates, fuel, and takeoff and landing performance. Weather alone fails.' },
  { id: 'fuel', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.167', prompt: 'How much fuel must you carry on an IFR flight?', rubric: 'Fuel to the destination, then to the alternate when an alternate is required, plus 45 minutes at normal cruise. Destination fuel only fails.' },
  { id: 'alternate', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.169', prompt: 'When do you have to file an alternate, and what weather must that alternate have?', rubric: 'An alternate is required unless, from one hour before to one hour after the ETA, the ceiling is at least 2,000 feet and the visibility is at least 3 statute miles. Standard alternate minimums are 600 feet and 2 miles for a precision approach, and 800 feet and 2 miles for a nonprecision approach. The 1-2-3 rule without the alternate minimums fails.' },
  { id: 'vor', section: 'FAR/AIM 2020', area: 'conocimiento', source: 'FAR/AIM 2020 · 14 CFR 91.171', prompt: 'How do you keep a VOR legal for IFR, and what error is acceptable?', rubric: 'A check every 30 days. A VOT or ground check within 4 degrees, an airborne check within 6 degrees, or a dual VOR check within 4 degrees. "I check the VOR sometimes" fails.' },
  { id: 'craft', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · autorización', prompt: 'Read back an IFR departure clearance. Which parts must be in that readback?', rubric: 'Clearance limit, route, altitude, departure frequency, and transponder code. Three parts or fewer fails.' },
  { id: 'departure', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · salidas', prompt: 'What is the difference between an obstacle departure procedure and a standard instrument departure?', rubric: 'The obstacle procedure gives obstacle clearance. The standard instrument departure gives obstacle clearance and a published route that also reduces pilot and controller workload. Calling both "a departure" fails.' },
  { id: 'void-time', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · autorización', prompt: 'Your clearance has a void time and you do not depart. What does that time mean, and what must you do?', rubric: 'After the void time he may not take off on that clearance. He must advise ATC within 30 minutes after the void time. "I wait" fails.' },
  { id: 'mea', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · en ruta', prompt: 'What is the difference between MEA and MOCA, and when may you fly below the MEA?', rubric: 'MEA is the lowest published enroute altitude for obstacle clearance and navigation signal along the whole route. MOCA gives obstacle clearance and assures the navigation signal only within 22 nautical miles of the VOR. He may fly down to the MOCA, not below it, when he is within that 22 miles using the VOR. Mixing the two up fails.' },
  { id: 'reports', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · reportes', prompt: 'Which reports are mandatory on an IFR flight in radar contact and when you are not?', rubric: 'At least four real reports, which may include leaving an assigned altitude, a missed approach, a true airspeed change of 5 percent or 10 knots, reaching or leaving a holding fix, loss of navigation or communication, or weather that was not forecast. "I report when ATC asks" fails.' },
  { id: 'hold', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · espera', prompt: 'Describe how you fly a standard hold. Include the turns, the timing, and how you enter.', rubric: 'Right turns unless published otherwise, one minute inbound below 14,000 feet, and an entry he can name: direct, parallel, or teardrop. Turns with no timing and no entry fails.' },
  { id: 'minimums', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · aproximación', prompt: 'When may you descend below the DA or MDA on an instrument approach?', rubric: 'He can make a normal descent to land, the flight visibility is at least the published visibility, and he has at least one required visual reference for the runway. "When I see the runway" with no visibility requirement fails.' },
  { id: 'missed', section: 'Jeppesen', area: 'conocimiento', source: 'Jeppesen Instrument/Commercial · aproximación frustrada', prompt: 'When do you fly the missed approach, and what do you tell ATC?', rubric: 'He goes missed at the missed approach point if he cannot continue, or if he loses the visual references after descending. The radio call says he is going missed and his intention or request. The call with no reason to go missed fails.' },
  { id: 'lost-comm', section: 'FAR/AIM 2020', area: 'seguridad', source: 'FAR/AIM 2020 · 14 CFR 91.185', prompt: 'You lose radio communication in IFR. What route do you fly, and what altitude?', rubric: 'Route, in this order: the last assigned, then the vectored route if he was being vectored, then the expected route, then the filed route. Altitude is the highest of the last assigned, the minimum IFR altitude, and the altitude he was told to expect. Route without altitude, or altitude without route, fails.' },

  { id: 'fire-call', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'There is a fire in the lavatory or the galley. Write only the radio call to ATC.', rubric: 'The call reports the fire and the location, and states the request or intention. Do not reward how to fight the fire. A call that never says fire fails.' },
  { id: 'decompression', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'You have a rapid decompression in cruise. Write the radio call and state your intention.', rubric: 'The call says rapid decompression and a clear intention, such as an emergency descent. No intention fails. Do not require a memorized checklist.' },
  { id: 'unconscious', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'The other pilot has fallen unconscious in cruise. Write the radio call.', rubric: 'He reports that the other pilot is unconscious and states what he is requesting. A medical essay with no call fails.' },
  { id: 'hydraulic', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'Your hydraulic system is malfunctioning. Write the radio call and ask for the services you need.', rubric: 'The malfunction and a specific service or request. "I have a problem, request assistance" with no system named fails.' },
  { id: 'object', section: 'Llamadas', area: 'seguridad', source: 'Hoja de examen · escenarios', prompt: 'A suspicious object is found in the cabin in flight. Write only the radio call to ATC.', rubric: 'A clear English call that reports the object and the request or intention. Do not reward tactics, weapons, or how to handle an attack. The call itself is the task.' },
{ id: 'pave', section: 'Handbook', area: 'conocimiento', source: 'Aviation Instructor\'s Handbook FAA-H-8083-9A', prompt: 'Before you accept a flight, how do you check the pilot, the aircraft, the environment, and the pressure to go?', rubric: 'He covers himself, the aircraft, the environment, and the external pressure. Naming a slogan without those four checks fails.' },
  { id: 'decide', section: 'Handbook', area: 'conocimiento', source: 'Aviation Instructor\'s Handbook FAA-H-8083-9A', prompt: 'Something changes in flight. How do you notice it, choose what to do, and carry it out?', rubric: 'He detects the change, estimates what it requires, chooses an outcome, acts, and checks the result. A slogan with no action fails.' },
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
  return QUESTIONS.map((q) => ({ id: q.id, section: q.section, area: q.area, source: q.source, prompt: q.prompt }));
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

const crypto = require('crypto');

const ROUND_DRAW = {
  'Hoja de examen': 6,
  'FAR/AIM 2020': 4,
  'Jeppesen': 3,
  'Handbook': 2,
  'Fraseología': 2,
  'Llamadas': 2
};

const usedSeries = new Set();

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    const hold = copy[i];
    copy[i] = copy[j];
    copy[j] = hold;
  }
  return copy;
}

function seriesKey(rows) {
  return rows.map((q) => q.id).sort().join('|');
}

function drawRound(blocked) {
  const bySection = {};
  QUESTIONS.forEach((q) => {
    if (!bySection[q.section]) bySection[q.section] = [];
    bySection[q.section].push(q);
  });
  const banned = new Set(usedSeries);
  (Array.isArray(blocked) ? blocked : []).forEach((key) => banned.add(String(key)));
  let drawn = [];
  let key = '';
  for (let attempt = 0; attempt < 200; attempt++) {
    drawn = [];
    Object.keys(ROUND_DRAW).forEach((section) => {
      const pool = shuffle(bySection[section] || []);
      drawn = drawn.concat(pool.slice(0, ROUND_DRAW[section]));
    });
    drawn = shuffle(drawn);
    key = seriesKey(drawn);
    if (!banned.has(key)) break;
  }
  if (banned.has(key) && usedSeries.size) {
    usedSeries.clear();
    return drawRound(blocked);
  }
  usedSeries.add(key);
  return drawn;
}

module.exports = {
  QUESTIONS,
  ROUND_DRAW,
  isJosueSanchez,
  questionById,
  publicQuestions,
  seriesKey,
  drawRound,
  parseGrade,
  grammarPrompt,
  readingPrompt,
  finalPrompt
};
