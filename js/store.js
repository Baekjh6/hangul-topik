// 기록 저장. 모든 기록은 이 기기의 브라우저 저장소에만 있다(밖으로 보내지 않는다).

const KEY = 'hangulTopik.v1';
export const VERSION = 1;

function blank() {
  return {
    v: VERSION,
    profile: null, // {country, countryText, name, nameKo, rel, partner, partnerKo, age}
    settings: { lang: 'en', hideTr: false, rate: 0.9, examMode: 'full', examMode2: 'full', examLook: 'paper', voice: '' }, // voice: 고른 음성 이름('' = 자동)
    progress: {}, // 학습 항목 id → {done, score, total, at}
    exams: [], // 시험 기록
    wrong: {}, // 문제 id → {unitId, qi, src, chosen, count, at, solved}
    words: {}, // 한국어 단어 → {ko, vi, th, my, lo, en, src, at, known}
    active: null, // 풀고 있는 시험
    writing: {}, // 쓰기 연습 문제 id → {text | blanks, shown, paper, checks, at}
    updatedAt: 0,
  };
}

let state = blank();
let storage = null;

export function normalize(s) {
  const b = blank();
  if (!s || typeof s !== 'object') return b;
  return {
    ...b,
    ...s,
    v: VERSION,
    settings: { ...b.settings, ...(s.settings || {}) },
    progress: s.progress && typeof s.progress === 'object' ? s.progress : {},
    exams: Array.isArray(s.exams) ? s.exams : [],
    wrong: s.wrong && typeof s.wrong === 'object' ? s.wrong : {},
    words: s.words && typeof s.words === 'object' ? s.words : {},
    writing: s.writing && typeof s.writing === 'object' ? s.writing : {},
  };
}

export function init(st) {
  storage = st === undefined ? globalThis.localStorage : st;
  try {
    const raw = storage && storage.getItem(KEY);
    state = raw ? normalize(JSON.parse(raw)) : blank();
  } catch {
    state = blank();
  }
  return state;
}

export function get() {
  return state;
}

export function save() {
  state.updatedAt = Date.now();
  try {
    if (storage) storage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function update(fn) {
  fn(state);
  return save();
}

export function reset() {
  state = blank();
  save();
}

// ---- 학습 기록 ----
export function setProgress(id, data) {
  update((s) => {
    s.progress[id] = { ...(s.progress[id] || {}), ...data, done: true, at: Date.now() };
  });
}

export function addWord(w, src = 'star') {
  if (!w || !w.ko) return false;
  if (state.words[w.ko]) return false;
  const { ko, vi, th, my, lo, en } = w;
  state.words[ko] = { ko, vi, th, my, lo, en, src, at: Date.now(), known: false };
  save();
  return true;
}

// 틀린 문제를 오답노트에 넣고, 그 문제의 단어를 단어장에 넣는다. 새로 들어간 단어 수를 돌려준다.
export function markWrong(qid, { unitId, qi, src, chosen, vocab = [] }) {
  const cur = state.wrong[qid];
  state.wrong[qid] = {
    unitId,
    qi,
    src,
    chosen: chosen ?? null,
    count: (cur ? cur.count : 0) + 1,
    at: Date.now(),
    solved: false,
  };
  let added = 0;
  for (const w of vocab) {
    if (w && w.ko && !state.words[w.ko]) {
      const { ko, vi, th, my, lo, en } = w;
      state.words[ko] = { ko, vi, th, my, lo, en, src: 'wrong', at: Date.now(), known: false };
      added++;
    }
  }
  save();
  return added;
}

export function solveWrong(qid) {
  if (state.wrong[qid] && !state.wrong[qid].solved) {
    state.wrong[qid].solved = true;
    state.wrong[qid].at = Date.now();
    save();
  }
}

export function openWrongIds() {
  return Object.keys(state.wrong).filter((k) => !state.wrong[k].solved);
}

// ---- 내보내기 / 불러오기 ----
export function exportJson() {
  return JSON.stringify(
    { app: 'hangul-topik', format: VERSION, exportedAt: new Date().toISOString(), data: { ...state, active: null } },
    null,
    1,
  );
}

export function parseImport(text) {
  let o;
  try {
    o = JSON.parse(text);
  } catch {
    throw new Error('not-backup');
  }
  if (!o || o.app !== 'hangul-topik' || !o.data || typeof o.data !== 'object') throw new Error('not-backup');
  return normalize(o.data);
}

// 두 기록을 합친다. 내 정보와 설정은 지금 기기 것을 지키고(없을 때만 가져옴), 나머지는 더 새로운 쪽을 고른다.
export function merge(local, incoming) {
  const a = normalize(JSON.parse(JSON.stringify(local)));
  const b = normalize(incoming);
  if (!a.profile && b.profile) {
    a.profile = b.profile;
    a.settings = { ...b.settings };
  }
  for (const [k, v] of Object.entries(b.progress)) {
    const cur = a.progress[k];
    if (!cur || (v.at || 0) > (cur.at || 0)) a.progress[k] = v;
  }
  const ids = new Set(a.exams.map((e) => e.id));
  for (const e of b.exams) if (!ids.has(e.id)) a.exams.push(e);
  a.exams.sort((x, y) => (x.at || 0) - (y.at || 0));
  for (const [k, v] of Object.entries(b.wrong)) {
    const cur = a.wrong[k];
    if (!cur) a.wrong[k] = v;
    else {
      const newer = (v.at || 0) > (cur.at || 0) ? v : cur;
      a.wrong[k] = { ...newer, count: Math.max(cur.count || 1, v.count || 1) };
    }
  }
  for (const [k, v] of Object.entries(b.words)) {
    const cur = a.words[k];
    if (!cur || (v.at || 0) > (cur.at || 0)) a.words[k] = v;
  }
  for (const [k, v] of Object.entries(b.writing)) {
    const cur = a.writing[k];
    if (!cur || (v.at || 0) > (cur.at || 0)) a.writing[k] = v;
  }
  return a;
}

export function applyImport(incoming, mode) {
  state = mode === 'replace' ? { ...normalize(incoming), active: null } : merge(state, incoming);
  save();
  return state;
}
