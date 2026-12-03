// 낱말 모음(data/wordsets.json) 규칙. 회화 묶음(일터 등)에 딸린 단어 목록이다.
// 모음 하나 또는 여러 개가 형식과 약속을 지키는지 보고, 어긴 것을 글로 돌려준다.
// 자동 검사(tests/)와 tools/add-wordsets.mjs가 같이 쓴다.
import { LANGS } from './bank-rules.mjs';
import { tProblems } from './lesson-rules.mjs';
import { TOPICS } from './dialogue-rules.mjs';

const KEYS = ['id', 'topic', 'title', 'words'];

export function wordsetProblems(w) {
  const out = [];
  if (!w || typeof w !== 'object') return ['낱말 모음이 객체가 아님'];
  const bad = (m) => out.push(`${w.id || '?'}: ${m}`);
  const see = (T, where) => {
    for (const p of tProblems(T, { holdersOk: false })) bad(`${where}: ${p}`);
  };

  if (!/^ws-\d{2}$/.test(w.id || '')) bad('id 모양이 다름 (예: ws-01)');
  for (const k of Object.keys(w)) if (!KEYS.includes(k)) bad('모르는 항목 ' + k);
  for (const k of KEYS) if (!(k in w)) bad('항목 없음 ' + k);
  if (!TOPICS.includes(w.topic)) bad('topic은 ' + TOPICS.join(', '));
  see(w.title, '제목');

  const words = Array.isArray(w.words) ? w.words : [];
  if (words.length < 8 || words.length > 14) bad(`낱말은 8~14개 (지금 ${words.length})`);
  if (new Set(words.map((x) => x && x.ko)).size !== words.length) bad('낱말이 겹침');
  for (const x of words) {
    see(x, `낱말 ${x && x.ko}`);
    for (const k of Object.keys(x || {})) if (!LANGS.includes(k)) bad(`낱말 ${x.ko}: 모르는 항목 ${k}`);
  }
  return out;
}

// 모음 전체: id 중복, 제목 중복, 같은 낱말이 두 모음에 들어감(단어장은 한국어 낱말 하나에 뜻 하나만 둔다)
export function wordsetSetProblems(list) {
  const out = [];
  const ids = new Set();
  const titles = new Set();
  const seen = new Map();
  for (const w of list) {
    out.push(...wordsetProblems(w));
    if (ids.has(w.id)) out.push('id가 겹침: ' + w.id);
    ids.add(w.id);
    const t = w.title && w.title.ko;
    if (titles.has(t)) out.push(`${w.id}: 제목이 겹침 "${t}"`);
    titles.add(t);
    for (const x of Array.isArray(w.words) ? w.words : []) {
      if (!x || !x.ko) continue;
      if (seen.has(x.ko)) out.push(`${w.id}: 낱말 "${x.ko}"가 ${seen.get(x.ko)}에도 있음`);
      else seen.set(x.ko, w.id);
    }
  }
  return out;
}

// 같은 한국어 낱말의 뜻이 곳마다 다르면 알려 준다(단어장에는 먼저 넣은 뜻만 남는다).
// sources: [{where, words: [{ko, vi, …}]}]. 같은 낱말이 여러 곳에 있으면 여섯 언어가 모두 같아야 한다.
export function glossConflicts(sources) {
  const out = [];
  const first = new Map();
  for (const s of sources) {
    for (const x of s.words) {
      if (!x || !x.ko) continue;
      const cur = first.get(x.ko);
      if (!cur) {
        first.set(x.ko, { where: s.where, word: x });
        continue;
      }
      const diff = LANGS.filter((l) => cur.word[l] !== x[l]);
      if (diff.length) out.push(`"${x.ko}": ${cur.where}와 ${s.where}의 뜻이 다름 (${diff.join(', ')})`);
    }
  }
  return out;
}
