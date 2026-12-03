// 학습 내용 불러오기. 모든 내용은 data/ 폴더의 JSON 파일이다.

export const D = {
  ui: {},
  hangul: { steps: [] },
  levels: [],
  lessons: {}, // 단계 id → {units: []}
  dialogues: [],
  wordsets: [], // 낱말 모음(회화 묶음에 딸린 단어 목록)
  blueprint: null,
  bank: [], // TOPIK 문제 묶음
  units: new Map(), // 묶음 id → 묶음 (TOPIK + 단원 확인 문제)
};

async function getJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path + ' (' + res.status + ')');
  return res.json();
}

export async function loadData() {
  const [ui, hangul, levels, dialogues, wordsets, blueprint, listening, reading] = await Promise.all([
    getJson('data/ui.json'),
    getJson('data/hangul.json'),
    getJson('data/levels.json'),
    getJson('data/dialogues.json'),
    getJson('data/wordsets.json'),
    getJson('data/topik/blueprint.json'),
    getJson('data/topik/topik1-listening.json'),
    getJson('data/topik/topik1-reading.json'),
  ]);
  Object.assign(D, { ui, hangul, levels, dialogues, wordsets, blueprint });
  D.bank = [...listening, ...reading];
  for (const lv of levels) {
    if (lv.file) D.lessons[lv.id] = await getJson('data/' + lv.file);
  }
  D.units = new Map();
  for (const u of D.bank) D.units.set(u.id, u);
  for (const lesson of Object.values(D.lessons)) {
    for (const unit of lesson.units) for (const q of unit.quiz || []) D.units.set(q.id, q);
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
