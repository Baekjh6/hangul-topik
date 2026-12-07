// 단원(초급 1 등) 규칙. 단원 하나 또는 여러 개가 형식과 약속을 지키는지 보고,
// 어긴 것을 글로 돌려준다. 자동 검사(tests/)와 tools/check-lesson.mjs가 같이 쓴다.
import { LANGS, scriptProblems } from './bank-rules.mjs';
import { particleProblems } from '../js/personalize.js';

const KEYS = ['id', 'title', 'goal', 'vocab', 'grammar', 'dialogue', 'reading', 'quiz'];

// 단계마다 단원 크기. 단원 id 앞머리의 첫 글자(b: 초급, i: 중급, a: 고급)로 고른다.
// reading: 중급부터 단원마다 짧은 읽기 글 하나(문장 수)와, 그 글을 읽고 푸는 확인 문제 수(맨 뒤에 둔다).
export const SHAPES = {
  b: { vocab: [10, 12], grammar: [2, 3], lines: [8, 10], reading: null },
  i: { vocab: [12, 15], grammar: [2, 3], lines: [10, 12], reading: { lines: [4, 7], quiz: 2 } },
  a: { vocab: [12, 15], grammar: [2, 3], lines: [10, 12], reading: { lines: [5, 8], quiz: 2 } },
};
export const shapeOf = (id) => SHAPES[String(id || '').charAt(0)] || null;
const PH = /\{(learner|partner|age|country)\}/g;
const SPEAKERS = ['learner', 'partner', 'other'];

const isT = (x) => x && typeof x === 'object' && LANGS.every((l) => typeof x[l] === 'string' && x[l].trim());
const holders = (text) => [...new Set(text.match(PH) || [])].sort().join();

// 이름·나이·나라 자리 뒤에는 받침에 따라 바뀌는 말을 붙이지 않는다.
// {country}는 나라마다 받침이 달라서 "{country} 사람", "{country}에서", "{country}에", "{country}의", "{country}도", "{country}만", "{country}하고"만 쓴다.
const COUNTRY_OK = /\{country\}(?= |에서|에(?!요)|의|도|만|하고|입니다|입니까|[,.!?…"')]|$)/;
export function holderProblems(koText) {
  const out = particleProblems(koText).map((x) => `이름 뒤 조사: "${x}"`);
  if (/\{age\}(?! 살)/.test(koText)) out.push('{age} 뒤에는 " 살"만');
  for (const m of koText.matchAll(/\{country\}.{0,3}/g)) if (!COUNTRY_OK.test(m[0])) out.push(`나라 뒤 조사: "${m[0]}"`);
  return out;
}

// 번역 묶음 하나를 본다. spoken: 음성으로 읽는 문장(숫자를 한글로), holdersOk: 이름 자리를 써도 되는지
export function tProblems(T, { spoken = false, holdersOk = true } = {}) {
  if (!isT(T)) return ['여섯 언어가 다 있어야 함'];
  const out = [...scriptProblems(T)];
  const want = holders(T.ko);
  if (!holdersOk && LANGS.some((l) => holders(T[l]))) out.push('이름 자리({learner} 등)를 쓰지 않는 곳');
  for (const l of LANGS) if (holders(T[l]) !== want) out.push(`${l} 번역의 이름 자리가 한국어 문장과 다름`);
  out.push(...holderProblems(T.ko));
  if (spoken && /\d/.test(T.ko)) out.push('소리 내어 읽는 한국어 문장의 숫자는 한글로: ' + T.ko);
  if (spoken && /[A-Za-z]/.test(T.ko.replace(PH, ''))) out.push('소리 내어 읽는 한국어 문장에 로마자를 쓰지 않음: ' + T.ko);
  for (const l of LANGS) if (/\s{2,}|^\s|\s$/.test(T[l])) out.push(`${l}: 앞뒤 공백이나 겹친 공백`);
  return out;
}

export function lessonUnitProblems(u) {
  const out = [];
  if (!u || typeof u !== 'object') return ['단원이 객체가 아님'];
  const bad = (m) => out.push(`${u.id || '?'}: ${m}`);
  const see = (T, where, opts) => {
    for (const p of tProblems(T, opts)) bad(`${where}: ${p}`);
  };

  if (!/^[a-z]\d-u\d{2}$/.test(u.id || '')) bad('id 모양이 다름 (예: b1-u04)');
  const S = shapeOf(u.id);
  if (!S) return [...out, `${u.id}: 이 앞머리의 단원 크기가 SHAPES에 없음`];
  const need = KEYS.filter((k) => k !== 'reading' || S.reading);
  for (const k of Object.keys(u)) if (!need.includes(k)) bad('모르는 항목 ' + k);
  for (const k of need) if (!(k in u)) bad('항목 없음 ' + k);
  const within = (n, [lo, hi]) => n >= lo && n <= hi;
  see(u.title, '제목', { holdersOk: false });
  see(u.goal, '목표', { holdersOk: false });

  // 단어
  const v = Array.isArray(u.vocab) ? u.vocab : [];
  if (!within(v.length, S.vocab)) bad(`단어는 ${S.vocab.join('~')}개 (지금 ${v.length})`);
  if (new Set(v.map((w) => w && w.ko)).size !== v.length) bad('단어가 겹침');
  for (const w of v) {
    const name = `단어 ${w && w.ko}`;
    see(w, name, { holdersOk: false });
    if (!w || !w.ex) bad(name + ': 예문(ex)이 없음');
    else see(w.ex, name + ' 예문', { spoken: true });
    for (const k of Object.keys(w || {})) if (!LANGS.includes(k) && k !== 'ex') bad(`${name}: 모르는 항목 ${k}`);
  }

  // 문법
  const g = Array.isArray(u.grammar) ? u.grammar : [];
  if (!within(g.length, S.grammar)) bad(`문법은 ${S.grammar.join('~')}개 (지금 ${g.length})`);
  for (const x of g) {
    const name = `문법 ${x && x.pattern}`;
    if (!x || typeof x.pattern !== 'string' || !x.pattern.trim()) bad('문법: pattern이 없음');
    see(x && x.desc, name + ' 설명', { holdersOk: false });
    const ex = (x && x.examples) || [];
    if (ex.length !== 3) bad(`${name}: 예문은 3개 (지금 ${ex.length})`);
    ex.forEach((e, i) => see(e, `${name} 예문${i + 1}`, { spoken: true }));
  }

  // 회화
  const d = u.dialogue || {};
  see(d.situation, '회화 상황');
  const lines = Array.isArray(d.lines) ? d.lines : [];
  if (!within(lines.length, S.lines)) bad(`회화는 ${S.lines.join('~')}줄 (지금 ${lines.length})`);
  for (const who of ['learner', 'partner']) if (!lines.some((l) => l.s === who)) bad('회화에 ' + who + '의 말이 없음');
  lines.forEach((l, i) => {
    const name = `회화 ${i + 1}줄`;
    if (!SPEAKERS.includes(l.s)) bad(name + ': s는 learner, partner, other');
    if (i && l.s === lines[i - 1].s) bad(name + ': 같은 사람이 이어서 말함');
    if (l.s === 'other') see(l.name, name + ' 이름', { holdersOk: false });
    else if ('name' in l) bad(name + ': name은 other에만');
    see(l.t, name, { spoken: true });
  });

  // 읽기 글(중급부터): 제목과 한 문장씩의 줄. 이름 자리는 쓰지 않는다(글은 남의 이야기로 쓴다).
  if (S.reading) {
    const r = u.reading || {};
    see(r.title, '읽기 제목', { holdersOk: false });
    const rl = Array.isArray(r.lines) ? r.lines : [];
    if (!within(rl.length, S.reading.lines)) bad(`읽기 글은 ${S.reading.lines.join('~')}문장 (지금 ${rl.length})`);
    rl.forEach((T, i) => see(T, `읽기 ${i + 1}문장`, { spoken: true, holdersOk: false }));
    for (const k of Object.keys(r)) if (!['title', 'lines'].includes(k)) bad('읽기: 모르는 항목 ' + k);
  }

  // 확인 문제. 중급은 맨 뒤 몇 문제가 읽기 글을 읽고 푸는 문제(reading: true)다. 글은 불러올 때 지문으로 붙인다(js/data.js).
  const q = Array.isArray(u.quiz) ? u.quiz : [];
  const nRead = S.reading ? S.reading.quiz : 0;
  if (q.length !== 5) bad(`확인 문제는 5개 (지금 ${q.length})`);
  const used = { 1: 0, 2: 0, 3: 0, 4: 0 };
  q.forEach((qu, i) => {
    const name = `확인 문제 ${i + 1}`;
    if (qu.id !== `${u.id}-q${i + 1}`) bad(`${name}: id는 ${u.id}-q${i + 1}`);
    if (qu.type !== 'LQ' || qu.passage !== '' || qu.box !== false) bad(name + ': type "LQ", passage "", box false');
    const wantRead = i >= q.length - nRead;
    if (wantRead && qu.reading !== true) bad(name + ': 맨 뒤 ' + nRead + '문제는 읽기 글 문제("reading": true)');
    if (!wantRead && 'reading' in qu) bad(name + ': "reading"은 맨 뒤 읽기 글 문제에만');
    for (const k of Object.keys(qu)) if (!['id', 'type', 'passage', 'box', 'questions', 'vocab', 'reading'].includes(k)) bad(name + ': 모르는 항목 ' + k);
    const x = Array.isArray(qu.questions) && qu.questions.length === 1 ? qu.questions[0] : null;
    if (!x) return bad(name + ': questions는 물음 하나');
    if (typeof x.q !== 'string' || !/고르세요\.$/.test(x.q.split('\n')[0])) bad(name + ': q의 첫 줄은 "…고르세요."로 끝남');
    if (PH.test(x.q)) bad(name + ': 물음에 이름 자리를 쓰지 않음');
    PH.lastIndex = 0;
    const o = x.options;
    if (!Array.isArray(o) || o.length !== 4 || o.some((s) => typeof s !== 'string' || !s.trim())) bad(name + ': 보기는 글자 4개');
    else {
      if (new Set(o.map((s) => s.trim())).size !== 4) bad(name + ': 보기가 겹침');
      if (o.some((s) => holders(s))) bad(name + ': 보기에 이름 자리를 쓰지 않음');
    }
    if (![1, 2, 3, 4].includes(x.answer)) bad(name + ': answer는 1~4');
    else used[x.answer]++;
    see(x.exp, name + ' 해설', { holdersOk: false });
    if (isT(x.exp) && LANGS.some((l) => /[①②③④]|[1-4]\s*번/.test(x.exp[l]))) bad(name + ': 해설에 보기 번호를 쓰지 않음');
    const qv = qu.vocab;
    if (!Array.isArray(qv) || qv.length < 1 || qv.length > 3) bad(name + ': 단어는 1~3개');
    else qv.forEach((w) => see(w, `${name} 단어 ${w && w.ko}`, { holdersOk: false }));
  });
  if (q.length === 5 && Object.values(used).some((n) => n > 2)) bad('확인 문제의 정답 번호가 한 번호에 세 번 이상 몰림');
  return out;
}

// 단원들이 가르치는 단어를 모은다(단어 → 처음 가르친 단원 id).
export function wordsOf(units, into = new Map()) {
  for (const u of units) for (const w of u.vocab || []) if (w && !into.has(w.ko)) into.set(w.ko, u.id);
  return into;
}

// 한 단계의 단원 전체: 단원 id 중복, 같은 단어를 두 단원에서 가르치지 않음.
// known: 앞 단계에서 이미 가르친 단어(단어 → 단원 id). 초급 2는 초급 1의 단어를 다시 가르치지 않는다.
export function lessonSetProblems(units, known = new Map()) {
  const out = [];
  const ids = new Set();
  const words = new Map(known);
  const prefixes = new Set(units.map((u) => String(u.id || '').split('-')[0]));
  if (prefixes.size > 1) out.push('한 단계의 단원 id는 앞머리가 같아야 함: ' + [...prefixes].join(', '));
  for (const u of units) {
    out.push(...lessonUnitProblems(u));
    if (ids.has(u.id)) out.push('단원 id가 겹침: ' + u.id);
    ids.add(u.id);
    for (const w of u.vocab || []) {
      if (words.has(w.ko)) out.push(`${u.id}: 단어 "${w.ko}"는 ${words.get(w.ko)}에서 이미 가르침`);
      else words.set(w.ko, u.id);
    }
  }
  return out;
}

// 줄 모양: 번역 묶음 하나, 단어 하나, 회화 한 줄, 물음 하나가 한 줄씩. 사람이 읽고 고치기 쉽게 둔다.
const J = JSON.stringify;
const depth = (v) => (v && typeof v === 'object' ? 1 + Math.max(0, ...Object.values(v).map(depth)) : 0);
function text(v, ind) {
  if (!v || typeof v !== 'object') return J(v);
  const inner = ind + '  ';
  if (Array.isArray(v)) {
    if (v.every((x) => !x || typeof x !== 'object')) return '[' + v.map((x) => J(x)).join(', ') + ']';
    return '[\n' + v.map((x) => inner + text(x, inner)).join(',\n') + '\n' + ind + ']';
  }
  if (depth(v) <= 2)
    return '{' + Object.entries(v).map(([k, x]) => `${J(k)}: ${Array.isArray(x) ? '[' + x.map((y) => J(y)).join(', ') + ']' : x && typeof x === 'object' ? '{' + Object.entries(x).map(([a, b]) => `${J(a)}: ${J(b)}`).join(', ') + '}' : J(x)}`).join(', ') + '}';
  return '{\n' + Object.entries(v).map(([k, x]) => `${inner}${J(k)}: ${text(x, inner)}`).join(',\n') + '\n' + ind + '}';
}
export const lessonText = (lesson) => text(lesson, '') + '\n';
// 회화 파일처럼 다른 내용 파일도 같은 줄 모양으로 쓴다.
export const compactText = (value) => text(value, '') + '\n';
