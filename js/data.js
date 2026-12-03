// 학습 내용 불러오기. 모든 내용은 data/ 폴더의 JSON 파일이다.

export const D = {
  ui: {},
  hangul: { steps: [] },
  levels: [],
  lessons: {}, // 단계 id → {units: []}
  dialogues: [],
  wordsets: [], // 낱말 모음(회화 묶음에 딸린 단어 목록)
  culture: [], // 한국 문화 읽을거리
  blueprint: null,
  bank: [], // TOPIK 문제 묶음
  units: new Map(), // 묶음 id → 묶음 (TOPIK + 단원 확인 문제 + 문화 읽을거리의 확인 문제)
};

// 문화 읽을거리의 주제 묶음. 목록 화면에 이 순서로 나온다. 묶음 이름은 화면 글자 culture.theme.<묶음>.
export const CULTURE_THEMES = ['manners', 'food', 'holiday', 'life', 'tradition', 'places'];

// 읽을거리의 확인 문제 세 개를 문제 묶음 모양으로 바꾼다. 오답노트가 TOPIK 문제, 단원 확인 문제와 같은 방식으로 다룬다.
// 글 전체가 지문(passage)이 되고, label(글 제목)은 오답노트의 한 줄 요약 앞에 붙는다.
export const cultureQuizUnit = (r) => ({
  id: r.id + '-q',
  type: 'LQ',
  label: r.title.ko,
  passage: r.lines.map((T) => T.ko).join(' '),
  box: true,
  questions: r.quiz,
  vocab: r.vocab,
});

async function getJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path + ' (' + res.status + ')');
  return res.json();
}

export async function loadData() {
  const [ui, hangul, levels, dialogues, wordsets, culture, blueprint, listening, reading] = await Promise.all([
    getJson('data/ui.json'),
    getJson('data/hangul.json'),
    getJson('data/levels.json'),
    getJson('data/dialogues.json'),
    getJson('data/wordsets.json'),
    getJson('data/culture.json'),
    getJson('data/topik/blueprint.json'),
    getJson('data/topik/topik1-listening.json'),
    getJson('data/topik/topik1-reading.json'),
  ]);
  Object.assign(D, { ui, hangul, levels, dialogues, wordsets, culture, blueprint });
  D.bank = [...listening, ...reading];
  for (const lv of levels) {
    if (lv.file) D.lessons[lv.id] = await getJson('data/' + lv.file);
  }
  D.units = new Map();
  for (const u of D.bank) D.units.set(u.id, u);
  for (const lesson of Object.values(D.lessons)) {
    for (const unit of lesson.units) for (const q of unit.quiz || []) D.units.set(q.id, q);
  }
  for (const r of culture) {
    const u = cultureQuizUnit(r);
    D.units.set(u.id, u);
  }
  return D;
}

export function getUnit(id) {
  return D.units.get(id);
}

export function findLessonUnit(id) {
  for (const [levelId, lesson] of Object.entries(D.lessons)) {
    const unit = lesson.units.find((u) => u.id === id);
    if (unit) return { levelId, unit };
  }
  return null;
}

export function typeInfo(type) {
  return D.blueprint.types[type] || D.blueprint.types.LQ;
}

export function sectionOf(type) {
  for (const sec of D.blueprint.sections) if (sec.groups.some((g) => g.type === type)) return sec.id;
  return 'lesson';
}

export function isListening(unit) {
  return Array.isArray(unit.script) && unit.script.length > 0;
}
