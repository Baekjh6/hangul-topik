// 회화 연습(data/dialogues.json) 규칙. 회화 하나 또는 여러 개가 형식과 약속을 지키는지 보고,
// 어긴 것을 글로 돌려준다. 자동 검사(tests/)와 tools/add-dialogues.mjs가 같이 쓴다.
import { LANGS } from './bank-rules.mjs';
import { tProblems } from './lesson-rules.mjs';

const KEYS = ['id', 'rel', 'title', 'situation', 'lines', 'vocab'];
// 주제 묶음. topic이 없는 회화는 '생활' 묶음이다. 화면의 탭 순서도 이 순서를 따른다.
export const TOPICS = ['travel', 'work', 'office', 'school'];
// 대화 상대(partner)가 나오지 않아도 되는 묶음. 일터에서는 반장님·선배, 직장에서는 팀장님·동료,
// 학교에서는 선생님·교수님·반 친구와 말한다.
export const PARTNER_OPTIONAL = ['work', 'office', 'school'];
export const needsPartner = (d) => !PARTNER_OPTIONAL.includes(d && d.topic);
const RELS = ['husband', 'friend', 'both'];
const SPEAKERS = ['learner', 'partner', 'other'];

export function dialogueProblems(d) {
  const out = [];
  if (!d || typeof d !== 'object') return ['회화가 객체가 아님'];
  const bad = (m) => out.push(`${d.id || '?'}: ${m}`);
  const see = (T, where, opts) => {
    for (const p of tProblems(T, opts)) bad(`${where}: ${p}`);
  };

  if (!/^d-\d{2}$/.test(d.id || '')) bad('id 모양이 다름 (예: d-07)');
  for (const k of Object.keys(d)) if (!KEYS.includes(k) && k !== 'topic') bad('모르는 항목 ' + k);
  for (const k of KEYS) if (!(k in d)) bad('항목 없음 ' + k);
  if (!RELS.includes(d.rel)) bad('rel은 husband, friend, both');
  if ('topic' in d) {
    if (!TOPICS.includes(d.topic)) bad('topic은 ' + TOPICS.join(', ') + ' (생활 회화에는 topic을 쓰지 않음)');
    else if (d.rel !== 'both') bad('topic이 있는 회화의 rel은 both');
  }
  see(d.title, '제목');
  see(d.situation, '상황');

  const lines = Array.isArray(d.lines) ? d.lines : [];
  if (lines.length < 8 || lines.length > 10) bad(`회화는 8~10줄 (지금 ${lines.length})`);
  for (const who of needsPartner(d) ? ['learner', 'partner'] : ['learner']) if (!lines.some((l) => l.s === who)) bad(who + '의 말이 없음');
  lines.forEach((l, i) => {
    const name = `${i + 1}줄`;
    if (!SPEAKERS.includes(l.s)) bad(name + ': s는 learner, partner, other');
    if (i && l.s === lines[i - 1].s) bad(name + ': 같은 사람이 이어서 말함');
    if (l.s === 'other') see(l.name, name + ' 이름', { holdersOk: false });
    else if ('name' in l) bad(name + ': name은 other에만');
    see(l.t, name, { spoken: true });
  });

  const v = Array.isArray(d.vocab) ? d.vocab : [];
  if (v.length < 3 || v.length > 5) bad(`단어는 3~5개 (지금 ${v.length})`);
  if (new Set(v.map((w) => w && w.ko)).size !== v.length) bad('단어가 겹침');
  for (const w of v) {
    see(w, `단어 ${w && w.ko}`, { holdersOk: false });
    for (const k of Object.keys(w || {})) if (!LANGS.includes(k)) bad(`단어 ${w.ko}: 모르는 항목 ${k}`);
  }
  return out;
}

// 회화 전체: id 중복, 제목 중복
export function dialogueSetProblems(list) {
  const out = [];
  const ids = new Set();
  const titles = new Set();
  for (const d of list) {
    out.push(...dialogueProblems(d));
    if (ids.has(d.id)) out.push('id가 겹침: ' + d.id);
    ids.add(d.id);
    const t = d.title && d.title.ko;
    if (titles.has(t)) out.push(`${d.id}: 제목이 겹침 "${t}"`);
    titles.add(t);
  }
  return out;
}
