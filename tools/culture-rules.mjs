// 한국 문화 읽을거리(data/culture.json) 규칙. 글 하나 또는 여러 개가 형식과 약속을 지키는지 보고,
// 어긴 것을 글로 돌려준다. 자동 검사(tests/)와 tools/add-culture.mjs가 같이 쓴다.
import { LANGS } from './bank-rules.mjs';
import { tProblems } from './lesson-rules.mjs';
import { CULTURE_THEMES } from '../js/data.js';

const KEYS = ['id', 'theme', 'title', 'lines', 'ask', 'vocab', 'quiz'];
// 주제 묶음과 그 순서는 앱(js/data.js)이 정한다. 묶음 이름은 화면 글자 culture.theme.<묶음>.
export const THEMES = CULTURE_THEMES;
const QKEYS = ['q', 'options', 'answer', 'exp'];
const PH = /\{(learner|partner|age|country)\}/;
// 소리 내어 읽는 줄: 한글, 띄어쓰기, 문장 부호 . , ? ! 와 작은따옴표(인용한 말)만 쓴다.
const SPOKEN_OK = /^[가-힣\s.,?!']+$/;

export function cultureProblems(r) {
  const out = [];
  if (!r || typeof r !== 'object') return ['글이 객체가 아님'];
  const bad = (m) => out.push(`${r.id || '?'}: ${m}`);
  const see = (T, where, opts) => {
    for (const p of tProblems(T, opts)) bad(`${where}: ${p}`);
  };

  if (!/^c-\d{2}$/.test(r.id || '')) bad('id 모양이 다름 (예: c-07)');
  for (const k of Object.keys(r)) if (!KEYS.includes(k)) bad('모르는 항목 ' + k);
  for (const k of KEYS) if (!(k in r)) bad('항목 없음 ' + k);
  if (!THEMES.includes(r.theme)) bad('theme은 ' + THEMES.join(', '));
  see(r.title, '제목', { holdersOk: false });

  // 글: 한 줄에 한 문장(짧은 두 문장까지). 이름 자리는 쓰지 않는다.
  const lines = Array.isArray(r.lines) ? r.lines : [];
  if (lines.length < 7 || lines.length > 9) bad(`글은 7~9줄 (지금 ${lines.length})`);
  lines.forEach((T, i) => {
    const name = `${i + 1}줄`;
    see(T, name, { spoken: true, holdersOk: false });
    const ko = (T && T.ko) || '';
    if (!SPOKEN_OK.test(ko)) bad(`${name}: 한글과 . , ? ! ' 만 쓴다: ${ko}`);
    if (!/[.?!]$/.test(ko)) bad(`${name}: 문장 부호로 끝나야 함`);
    if (ko.length > 60) bad(`${name}: 너무 긺 (${ko.length}자, 60자까지)`);
  });

  // 생각해 보기: 학습자에게 묻는 한 문장. 나라 자리({country})만 쓸 수 있다.
  see(r.ask, '생각해 보기', { spoken: true });
  const ask = (r.ask && r.ask.ko) || '';
  if (/\{(learner|partner|age)\}/.test(ask)) bad('생각해 보기: 이름 자리는 {country}만');
  if (!/\?$/.test(ask)) bad('생각해 보기: 물음표로 끝나야 함');
  if (!SPOKEN_OK.test(ask.replace(/\{country\}/g, ''))) bad(`생각해 보기: 한글과 . , ? ! ' 만 쓴다: ${ask}`);

  // 단어
  const v = Array.isArray(r.vocab) ? r.vocab : [];
  if (v.length !== 5) bad(`단어는 5개 (지금 ${v.length})`);
  if (new Set(v.map((w) => w && w.ko)).size !== v.length) bad('단어가 겹침');
  for (const w of v) {
    see(w, `단어 ${w && w.ko}`, { holdersOk: false });
    for (const k of Object.keys(w || {})) if (!LANGS.includes(k)) bad(`단어 ${w.ko}: 모르는 항목 ${k}`);
  }

  // 확인 문제: 글을 읽고 푸는 물음 3개. 보기는 한국어 네 개, 해설은 여섯 언어.
  const q = Array.isArray(r.quiz) ? r.quiz : [];
  if (q.length !== 3) bad(`확인 문제는 3개 (지금 ${q.length})`);
  const answers = [];
  q.forEach((x, i) => {
    const name = `확인 문제 ${i + 1}`;
    if (!x || typeof x !== 'object') return bad(name + ': 객체가 아님');
    for (const k of Object.keys(x)) if (!QKEYS.includes(k)) bad(`${name}: 모르는 항목 ${k}`);
    if (typeof x.q !== 'string' || !/고르세요\.$/.test(x.q.split('\n')[0])) bad(name + ': q의 첫 줄은 "…고르세요."로 끝남');
    if (PH.test(x.q || '')) bad(name + ': 물음에 이름 자리를 쓰지 않음');
    const o = x.options;
    if (!Array.isArray(o) || o.length !== 4 || o.some((s) => typeof s !== 'string' || !s.trim())) bad(name + ': 보기는 글자 4개');
    else {
      if (new Set(o.map((s) => s.trim())).size !== 4) bad(name + ': 보기가 겹침');
      if (o.some((s) => PH.test(s))) bad(name + ': 보기에 이름 자리를 쓰지 않음');
      if (o.some((s) => /^\s|\s$|\s{2,}/.test(s))) bad(name + ': 보기의 앞뒤 공백이나 겹친 공백');
    }
    if (![1, 2, 3, 4].includes(x.answer)) bad(name + ': answer는 1~4');
    else answers.push(x.answer);
    see(x.exp, name + ' 해설', { holdersOk: false });
    if (x.exp && LANGS.some((l) => /[①②③④]|[1-4]\s*번/.test(x.exp[l] || ''))) bad(name + ': 해설에 보기 번호를 쓰지 않음');
  });
  if (answers.length === 3 && new Set(answers).size === 1) bad('확인 문제 세 개의 정답 번호가 모두 같음');
  return out;
}

// 글 전체: id 중복, 제목 중복, 같은 단어를 두 글에서 가르치지 않음.
export function cultureSetProblems(list) {
  const out = [];
  const ids = new Set();
  const titles = new Set();
  const words = new Map();
  for (const r of list) {
    out.push(...cultureProblems(r));
    if (ids.has(r.id)) out.push('id가 겹침: ' + r.id);
    ids.add(r.id);
    const t = r.title && r.title.ko;
    if (titles.has(t)) out.push(`${r.id}: 제목이 겹침 "${t}"`);
    titles.add(t);
    for (const w of r.vocab || []) {
      if (!w) continue;
      if (words.has(w.ko)) out.push(`${r.id}: 단어 "${w.ko}"는 ${words.get(w.ko)}에 이미 있음`);
      else words.set(w.ko, r.id);
    }
  }
  return out;
}
