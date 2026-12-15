// 학습 내용 불러오기. 모든 내용은 data/ 폴더의 JSON 파일이다.

export const D = {
  ui: {},
  hangul: { steps: [] },
  levels: [],
  lessons: {}, // 단계 id → {units: []}. lazy 단계는 그 단계를 열 때 채운다(ensureLevel).
  failed: {}, // 받지 못한 lazy 단계 id → true (다시 받기 단추로 지운다)
  dialogues: [],
  wordsets: [], // 낱말 모음(회화 묶음에 딸린 단어 목록)
  culture: [], // 한국 문화 읽을거리
  blueprint: null,
  writing: null, // TOPIK II 쓰기 연습(data/topik/topik2-writing.json)
  blueprint2: null, // TOPIK II 모의시험 구성표(data/topik/topik2-exam.json)
  bank: [], // TOPIK I 문제 묶음
  bank2: [], // TOPIK II 문제 묶음(읽기·듣기, 연습용)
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
  const [ui, hangul, levels, dialogues, wordsets, culture, blueprint, listening, reading, reading2, listening2, blueprint2, writing] = await Promise.all([
    getJson('data/ui.json'),
    getJson('data/hangul.json'),
    getJson('data/levels.json'),
    getJson('data/dialogues.json'),
    getJson('data/wordsets.json'),
    getJson('data/culture.json'),
    getJson('data/topik/blueprint.json'),
    getJson('data/topik/topik1-listening.json'),
    getJson('data/topik/topik1-reading.json'),
    getJson('data/topik/topik2-reading.json'),
    getJson('data/topik/topik2-listening.json'),
    getJson('data/topik/topik2-exam.json'),
    getJson('data/topik/topik2-writing.json'),
  ]);
  Object.assign(D, { ui, hangul, levels, dialogues, wordsets, culture, blueprint, blueprint2, writing });
  D.bank = [...listening, ...reading];
  D.units = new Map();
  D.bank2 = [...listening2, ...reading2];
  for (const u of [...D.bank, ...D.bank2]) D.units.set(u.id, u);
  // lazy가 아닌 단계(초급)는 처음에 받는다. lazy 단계(중급부터)는 그 단계를 열 때 받는다.
  for (const lv of levels) {
    if (lv.file && !lv.lazy) addLesson(lv.id, await getJson('data/' + lv.file));
  }
  for (const r of culture) {
    const u = cultureQuizUnit(r);
    D.units.set(u.id, u);
  }
  return D;
}

function addLesson(levelId, lesson) {
  D.lessons[levelId] = lesson;
  for (const unit of lesson.units)
    for (const q of unit.quiz || []) {
      // 읽기 글 문제(중급부터): 오답노트에서도 글을 볼 수 있게 단원의 읽기 글을 지문으로 붙인다.
      if (q.reading && unit.reading) Object.assign(q, { passage: unit.reading.lines.map((T) => T.ko).join(' '), box: true, label: unit.reading.title.ko });
      D.units.set(q.id, q);
    }
}

// 단원·문제 id의 앞머리(b1, i1 …)로 그 id가 든 단계를 찾는다. levels.json의 prefix 칸.
export function levelOfId(id) {
  const p = String(id || '').split('-')[0];
  return D.levels.find((lv) => lv.file && lv.prefix === p) || null;
}

// 단계 파일을 아직 받지 않았으면 받는다. 받았거나 받으면 true, 못 받으면 false(D.failed에 적는다).
const loading = new Map();
export function ensureLevel(levelId) {
  if (D.lessons[levelId]) return Promise.resolve(true);
  const lv = D.levels.find((l) => l.id === levelId);
  if (!lv || !lv.file) return Promise.resolve(false);
  if (!loading.has(levelId)) {
    loading.set(
      levelId,
      getJson('data/' + lv.file)
        .then((lesson) => {
          addLesson(levelId, lesson);
          delete D.failed[levelId];
          return true;
        })
        .catch(() => {
          D.failed[levelId] = true;
          return false;
        })
        .finally(() => loading.delete(levelId)),
    );
  }
  return loading.get(levelId);
}

// ids(단원·문제 id) 가운데 아직 받지 않은 단계에 든 것이 있으면 그 단계 id들. 받지 못한 단계는 빼서 같은 단계를 거듭 받으려 하지 않는다.
export function missingLevels(ids) {
  const out = new Set();
  for (const id of ids) {
    const lv = levelOfId(id);
    if (lv && !D.lessons[lv.id] && !D.failed[lv.id]) out.add(lv.id);
  }
  return [...out];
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

// 그림 유형(구성표의 image 칸)의 묶음이면 보기 그림 네 장의 주소, 아니면 null.
// 그림은 img/topik/<묶음 id>-1.webp ~ -4.webp 이고, 보기 순서와 같다.
export function picsOf(unit) {
  if (!unit || !D.blueprint) return null;
  // 그래프 보기(charts)는 파일이 아니라 자료로 그린다.
  if (unit.charts) return unit.charts;
  const groups = [...D.blueprint.sections.flatMap((s) => s.groups), ...D.blueprint.topik2listening.groups];
  const image = groups.some((g) => g.type === unit.type && g.image);
  return image ? [1, 2, 3, 4].map((n) => `img/topik/${unit.id}-${n}.webp`) : null;
}

// 모의시험 종류: 'topik1'(TOPIK I) 또는 'topik2'(TOPIK II). 시험 기록의 examId로 구성표와 문제 은행을 찾는다.
export function blueprintOf(examId) {
  return examId === 'topik2' ? D.blueprint2 : D.blueprint;
}
export function bankOf(examId) {
  return examId === 'topik2' ? D.bank2 : D.bank;
}
