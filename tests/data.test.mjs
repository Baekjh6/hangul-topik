// 학습 내용(JSON) 자동 검사. 실행: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { particleProblems } from '../js/personalize.js';
import { setProblems, scriptProblems } from '../tools/bank-rules.mjs';
import { lessonSetProblems, lessonUnitProblems, wordsOf } from '../tools/lesson-rules.mjs';
import { dialogueSetProblems, needsPartner } from '../tools/dialogue-rules.mjs';
import { wordsetSetProblems, glossConflicts } from '../tools/wordset-rules.mjs';
import { cultureSetProblems, THEMES } from '../tools/culture-rules.mjs';
import { cultureQuizUnit } from '../js/data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const LANGS = ['ko', 'vi', 'th', 'my', 'lo', 'en'];

function walk(dir) {
  return readdirSync(path.join(root, dir)).flatMap((name) => {
    const rel = dir + '/' + name;
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

function isT(x, where) {
  assert.ok(x && typeof x === 'object', where + ': 번역 객체가 없음');
  for (const l of LANGS) assert.ok(typeof x[l] === 'string' && x[l].trim(), `${where}: ${l} 번역이 비어 있음`);
}

const PH = /\{(learner|partner|age|country)\}/g;
function samePlaceholders(T, where) {
  const want = [...new Set(T.ko.match(PH) || [])].sort().join();
  for (const l of LANGS) {
    const got = [...new Set(T[l].match(PH) || [])].sort().join();
    assert.equal(got, want, `${where}: ${l} 번역의 이름 자리가 한국어 문장과 다름`);
  }
  assert.deepEqual(particleProblems(T.ko), [], `${where}: 이름 뒤 조사 규칙 위반`);
  assert.ok(!/\{age\}(?! 살)/.test(T.ko), `${where}: {age} 뒤에는 " 살"만`);
}

function checkQuizUnit(u, where) {
  assert.ok(u.id && u.type, where + ': id/type');
  assert.ok(Array.isArray(u.questions) && u.questions.length >= 1, where + ': questions');
  for (const [i, q] of u.questions.entries()) {
    const w = `${where} 물음${i + 1}`;
    assert.equal(q.options.length, 4, w + ': 보기 4개');
    assert.equal(new Set(q.options).size, 4, w + ': 보기가 겹침');
    assert.ok([1, 2, 3, 4].includes(q.answer), w + ': answer 1~4');
    isT(q.exp, w + ' 해설');
    assert.equal(typeof q.q, 'string', w + ': q');
  }
  for (const [i, v] of (u.vocab || []).entries()) isT(v, `${where} 단어${i + 1}`);
}

test('화면 글자: 모든 항목에 여섯 언어가 있고, 코드가 쓰는 항목이 다 있다', () => {
  const ui = json('data/ui.json');
  for (const [k, v] of Object.entries(ui)) isT(v, 'ui ' + k);
  const used = new Set();
  for (const f of walk('js')) {
    const src = read(f);
    for (const m of src.matchAll(/\b(?:ko|sub|bi)\(\s*'([\w.]+)'/g)) used.add(m[1]);
    for (const m of src.matchAll(/'((?:nav|start|home|tts|hangul|quiz|learn|level|unit|word|talk|culture|topik|history|practice|exam|paper|result|me|words|wrong|review|set)\.[\w.]+)'/g)) used.add(m[1]);
  }
  for (const k of used) {
    if (k.endsWith('.')) {
      assert.ok(Object.keys(ui).some((x) => x.startsWith(k)), '화면 글자 묶음 없음: ' + k);
    } else assert.ok(ui[k], '화면 글자 없음: ' + k);
  }
  for (const k of ['start.rel.husband', 'start.rel.friend', 'talk.rel.husband', 'talk.rel.friend', 'talk.rel.both', 'topik.listening', 'topik.reading', 'hangul.learn', 'hangul.quiz', 'words.todo', 'words.all', 'words.src.wrong', 'words.src.star', 'me.words', 'me.wrong', 'me.history', 'me.settings'])
    assert.ok(ui[k], '화면 글자 없음: ' + k);
});

test('TOPIK 문제 은행: 형식, 유형, 중복', () => {
  const bp = json('data/topik/blueprint.json');
  const L = json('data/topik/topik1-listening.json');
  const R = json('data/topik/topik1-reading.json');
  // 유형별 약속(대본 줄 수, 빈칸 표시, 보기 모양, 해설에 보기 번호 금지, 정답 번호 쏠림)은 tools/bank-rules.mjs에 있다.
  assert.deepEqual(setProblems([...L, ...R], bp), [], '문제 은행 규칙');
  const ids = new Set();
  for (const u of [...L, ...R]) {
    assert.ok(!ids.has(u.id), '중복 id ' + u.id);
    ids.add(u.id);
    assert.ok(bp.types[u.type], u.id + ': 구성표에 없는 유형 ' + u.type);
    checkQuizUnit(u, u.id);
    const group = bp.sections.flatMap((s) => s.groups).find((g) => g.type === u.type);
    assert.equal(u.questions.length, group.perUnit, u.id + ': 한 묶음의 문제 수');
    if (u.questions.length > 1) for (const q of u.questions) assert.ok(q.q.trim(), u.id + ': 두 물음 유형은 q가 있어야 함');
  }
  for (const u of L) {
    assert.ok(Array.isArray(u.script) && u.script.length, u.id + ': 대본');
    for (const l of u.script) {
      assert.ok(['M', 'F', 'N'].includes(l.s) && l.t.trim(), u.id + ': 대본 줄');
      assert.ok(!/\d/.test(l.t), u.id + ': 대본의 숫자는 한글로 (음성이 읽기 쉽게)');
    }
  }
  for (const u of R) assert.ok(typeof u.passage === 'string' && u.passage.trim(), u.id + ': 지문');
  // 축소판에 쓰는 모든 자리에 후보가 뽑는 수보다 많아야 "다시 풀면 새 문제"가 된다.
  const count = {};
  for (const u of [...L, ...R]) count[u.type] = (count[u.type] || 0) + 1;
  for (const s of bp.sections)
    for (const m of s.mini) {
      const have = m.types.reduce((n, t) => n + (count[t] || 0), 0);
      assert.ok(have >= m.units + 1, `축소판 ${m.types.join('/')} 후보 부족 (${have})`);
    }
});

test('초급 단원: 형식과 이름 자리 규칙', () => {
  const levels = json('data/levels.json');
  const seen = new Set();
  const known = new Map(); // 앞 단계에서 가르친 단어. 뒤 단계가 다시 가르치면 안 된다.
  for (const lv of levels) {
    isT(lv.title, lv.id + ' 제목');
    assert.ok(Array.isArray(lv.topics) && lv.topics.length, lv.id + ' 주제 목록');
    // prefix: 단원 id의 앞머리. 받지 않은 단계의 기록(진도, 오답)을 보고 어느 파일을 받을지 찾는 데 쓴다.
    assert.match(String(lv.prefix), /^[a-z]\d$/, lv.id + ' prefix');
    if (!lv.file) continue;
    const lesson = json('data/' + lv.file);
    assert.ok(lesson.units.length >= 1);
    for (const u of lesson.units) assert.ok(u.id.startsWith(lv.prefix + '-'), `${u.id}: ${lv.id}의 prefix(${lv.prefix})로 시작해야 함`);
    // 단원 규칙(단어 10~12개, 문법 2~3개, 회화 줄 수, 확인 문제 5개, 이름 자리, 번역 칸 글자, 같은 단어를 두 번 가르치지 않기)은 tools/lesson-rules.mjs에 있다.
    assert.deepEqual(lessonSetProblems(lesson.units, known), [], lv.id + ' 단원 규칙');
    wordsOf(lesson.units, known);
    if (lv.note) isT(lv.note, lv.id + ' 안내');
    for (const u of lesson.units) {
      assert.ok(!seen.has(u.id), '중복 단원 ' + u.id);
      seen.add(u.id);
      isT(u.title, u.id + ' 제목');
      isT(u.goal, u.id + ' 목표');
      assert.ok(u.vocab.length >= 8, u.id + ': 단어 수');
      for (const w of u.vocab) {
        isT(w, `${u.id} 단어 ${w.ko}`);
        if (w.ex) {
          isT(w.ex, `${u.id} 예문 ${w.ko}`);
          samePlaceholders(w.ex, `${u.id} 예문 ${w.ko}`);
        }
      }
      assert.ok(u.grammar.length >= 1, u.id + ': 문법');
      for (const g of u.grammar) {
        assert.ok(g.pattern, u.id + ': 문형');
        isT(g.desc, `${u.id} 문법 ${g.pattern}`);
        for (const ex of g.examples) {
          isT(ex, `${u.id} 문법 예문`);
          samePlaceholders(ex, `${u.id} 문법 예문 "${ex.ko}"`);
        }
      }
      isT(u.dialogue.situation, u.id + ' 회화 상황');
      for (const l of u.dialogue.lines) {
        assert.ok(['learner', 'partner', 'other'].includes(l.s), u.id + ': 말하는 사람');
        if (l.s === 'other') isT(l.name, u.id + ' 제3자 이름');
        isT(l.t, `${u.id} 회화 "${l.t && l.t.ko}"`);
        samePlaceholders(l.t, `${u.id} 회화 "${l.t.ko}"`);
      }
      assert.ok(u.quiz.length >= 3, u.id + ': 확인 문제');
      for (const q of u.quiz) {
        assert.ok(!seen.has(q.id), '중복 문제 ' + q.id);
        seen.add(q.id);
        assert.equal(q.type, 'LQ');
        assert.equal(q.questions.length, 1);
        checkQuizUnit(q, q.id);
        assert.ok(!PH.test(q.questions[0].q), q.id + ': 확인 문제에는 이름 자리를 쓰지 않는다');
        PH.lastIndex = 0;
      }
    }
  }
});

test('회화: 형식, 관계, 이름 자리 규칙', () => {
  const ds = json('data/dialogues.json');
  assert.ok(ds.length >= 6);
  // 회화 규칙(줄 수, 말하는 사람이 번갈아, 단어 3~5개, 이름 자리, 번역 칸 글자, 소리 내어 읽는 줄의 숫자)은 tools/dialogue-rules.mjs에 있다.
  assert.deepEqual(dialogueSetProblems(ds), [], '회화 규칙');
  const rels = new Set(ds.map((d) => d.rel));
  for (const r of ['husband', 'friend', 'both']) assert.ok(rels.has(r), '관계 ' + r + ' 회화가 없음');
  // 주제 묶음(여행 등)마다 탭 이름과 한 줄 설명이 화면 글자에 있어야 한다. topic이 없는 회화는 '생활' 탭.
  const ui = json('data/ui.json');
  assert.ok(ui['talk.topic.daily'], '화면 글자 없음: talk.topic.daily');
  assert.ok(ds.some((d) => !d.topic), '생활 회화가 없음');
  for (const t of new Set(ds.map((d) => d.topic).filter(Boolean))) {
    assert.ok(ui['talk.topic.' + t], '화면 글자 없음: talk.topic.' + t);
    assert.ok(ui['talk.topic.' + t + '.d'], '화면 글자 없음: talk.topic.' + t + '.d');
  }
  const ids = new Set();
  for (const d of ds) {
    assert.ok(!ids.has(d.id), '중복 ' + d.id);
    ids.add(d.id);
    isT(d.title, d.id + ' 제목');
    isT(d.situation, d.id + ' 상황');
    samePlaceholders(d.title, d.id + ' 제목');
    samePlaceholders(d.situation, d.id + ' 상황');
    assert.ok(d.lines.length >= 4, d.id + ': 줄 수');
    assert.ok(d.lines.some((l) => l.s === 'learner'), d.id + ': 학습자의 말이 없음');
    // 일터 묶음에서는 대화 상대가 나오지 않아도 된다(반장님, 선배와 말한다).
    if (needsPartner(d)) assert.ok(d.lines.some((l) => l.s === 'partner'), d.id + ': 학습자와 상대가 모두 말해야 함');
    for (const l of d.lines) {
      assert.ok(['learner', 'partner', 'other'].includes(l.s), d.id + ': 말하는 사람');
      if (l.s === 'other') isT(l.name, d.id + ' 제3자 이름');
      isT(l.t, `${d.id} "${l.t && l.t.ko}"`);
      samePlaceholders(l.t, `${d.id} "${l.t.ko}"`);
    }
    for (const v of d.vocab || []) isT(v, `${d.id} 단어 ${v.ko}`);
  }
  const all = JSON.stringify(ds);
  assert.ok(all.includes('{age}') && all.includes('{country}'), '나이와 나라를 쓰는 자기소개 회화가 있어야 함');
});

test('낱말 모음: 형식, 묶음, 회화의 단어와 뜻이 같은지', () => {
  const sets = json('data/wordsets.json');
  // 모음 규칙(낱말 8~14개, 여섯 언어, 같은 낱말을 두 모음에 넣지 않기)은 tools/wordset-rules.mjs에 있다.
  assert.deepEqual(wordsetSetProblems(sets), [], '낱말 모음 규칙');
  const ui = json('data/ui.json');
  for (const k of ['talk.words', 'words.hint', 'words.done']) assert.ok(ui[k], '화면 글자 없음: ' + k);
  // 낱말 모음은 같은 묶음의 회화 탭 아래에 보인다. 회화가 없는 묶음의 모음은 보일 곳이 없다.
  const ds = json('data/dialogues.json');
  const topics = new Set(ds.map((d) => d.topic).filter(Boolean));
  for (const w of sets) assert.ok(topics.has(w.topic), w.id + ': 회화가 없는 묶음 ' + w.topic);
  // 같은 낱말의 뜻은 낱말 모음과 그 묶음 회화의 단어에서 같아야 한다(단어장에는 먼저 넣은 뜻만 남는다).
  const withSets = new Set(sets.map((w) => w.topic));
  const sources = [...sets.map((w) => ({ where: w.id, words: w.words })), ...ds.filter((d) => withSets.has(d.topic)).map((d) => ({ where: d.id, words: d.vocab }))];
  assert.deepEqual(glossConflicts(sources), [], '낱말 모음과 회화 단어의 뜻');
});

test('문화 읽을거리: 형식, 묶음, 확인 문제', () => {
  const list = json('data/culture.json');
  assert.ok(list.length >= 6);
  // 글 규칙(7~9줄, 소리 내어 읽는 줄의 글자, 생각해 보기의 나라 자리, 단어 5개, 확인 문제 3개, 같은 단어를 두 글에 넣지 않기)은 tools/culture-rules.mjs에 있다.
  assert.deepEqual(cultureSetProblems(list), [], '문화 읽을거리 규칙');
  // 묶음마다 이름이 화면 글자에 있어야 하고, 묶음마다 글이 있어야 목록이 비지 않는다.
  const ui = json('data/ui.json');
  for (const k of ['culture.title', 'culture.lead', 'culture.ask', 'culture.prev', 'culture.next']) assert.ok(ui[k], '화면 글자 없음: ' + k);
  for (const t of THEMES) {
    assert.ok(ui['culture.theme.' + t], '화면 글자 없음: culture.theme.' + t);
    assert.ok(list.some((r) => r.theme === t), '글이 없는 묶음: ' + t);
  }
  // 확인 문제는 오답노트에서 다른 문제와 같은 방식으로 다뤄진다: 묶음 모양이 맞고, id가 TOPIK 문제나 단원 확인 문제와 겹치지 않아야 한다.
  const taken = new Set([...json('data/topik/topik1-listening.json'), ...json('data/topik/topik1-reading.json')].map((u) => u.id));
  for (const lv of json('data/levels.json')) {
    if (lv.file) for (const u of json('data/' + lv.file).units) for (const q of u.quiz || []) taken.add(q.id);
  }
  for (const r of list) {
    const u = cultureQuizUnit(r);
    checkQuizUnit(u, r.id + ' 확인 문제');
    assert.ok(!taken.has(u.id), '문제 묶음 id가 겹침: ' + u.id);
    taken.add(u.id);
    assert.ok(u.passage.length > 100, r.id + ': 오답노트에 보일 지문');
    isT(r.title, r.id + ' 제목');
    isT(r.ask, r.id + ' 생각해 보기');
    samePlaceholders(r.ask, r.id + ' 생각해 보기');
    for (const T of r.lines) isT(T, `${r.id} "${T && T.ko}"`);
  }
});

test('한글 기초: 글자와 듣고 고르기에 필요한 값', () => {
  const hg = json('data/hangul.json');
  const ids = new Set();
  for (const s of hg.steps) {
    assert.ok(!ids.has(s.id));
    ids.add(s.id);
    isT(s.title, s.id + ' 제목');
    if (s.soon) continue;
    isT(s.desc, s.id + ' 설명');
    assert.deepEqual(scriptProblems(s.desc), [], s.id + ' 설명: 번역 칸의 글자');
    assert.ok(s.items.length >= 4, s.id + ': 보기 4개를 만들려면 글자가 4개 이상');
    if (s.kind === 'phrases') {
      // 문장 걸음: 소리를 듣고 뜻을 고르므로 문장도 번역도 서로 달라야 한다.
      for (const it of s.items) {
        isT(it, `${s.id} 문장 ${it.ko}`);
        assert.deepEqual(scriptProblems(it), [], `${s.id} 문장 ${it.ko}: 번역 칸의 글자`);
        assert.ok(!/[0-9A-Za-z]/.test(it.ko),`${s.id} 문장 ${it.ko}: 소리 내어 읽는 문장에 숫자나 로마자를 쓰지 않음`);
      }
      for (const l of LANGS) assert.equal(new Set(s.items.map((i) => i[l])).size, s.items.length, `${s.id}: ${l} 문장이 겹침`);
      continue;
    }
    assert.equal(new Set(s.items.map((i) => i.ch)).size, s.items.length, s.id + ': 글자 중복');
    for (const it of s.items) assert.ok(it.ch && it.say && it.rom, s.id + ': 글자 값');
    for (const w of s.words || []) {
      isT(w, `${s.id} 낱말 ${w.ko}`);
      assert.deepEqual(scriptProblems(w), [], `${s.id} 낱말 ${w.ko}: 번역 칸의 글자`);
    }
  }
});

test('오프라인 목록(sw.js)이 실제 파일과 맞는다', () => {
  const sw = read('sw.js');
  // 설정 화면에 보이는 버전(js/version.js)과 저장분의 버전(sw.js)은 같은 값이어야 한다.
  const swVersion = (sw.match(/const VERSION = '([^']+)'/) || [])[1];
  const appVersion = (read('js/version.js').match(/export const VERSION = '([^']+)'/) || [])[1];
  assert.ok(swVersion, 'sw.js에 VERSION이 없음');
  assert.equal(appVersion, swVersion, 'js/version.js와 sw.js의 VERSION이 다름');
  const listed = [...sw.matchAll(/^\s*'([^']+)',?\s*$/gm)].map((m) => m[1]).filter((p) => p !== './');
  // lazy 단계의 단원 파일은 목록에 넣지 않는다(그 단계를 열 때 받는다).
  const lazy = json('data/levels.json').filter((lv) => lv.lazy && lv.file).map((lv) => 'data/' + lv.file);
  const actual = ['index.html', 'manifest.webmanifest', ...walk('css'), ...walk('js'), ...walk('data'), ...walk('icons'), ...walk('img')].filter((f) => !lazy.includes(f));
  for (const f of lazy) assert.ok(!listed.includes(f), 'lazy 단계 파일은 sw.js 목록에 넣지 않음: ' + f);
  for (const f of actual) assert.ok(listed.includes(f), 'sw.js 목록에 없음: ' + f);
  for (const f of listed) assert.ok(actual.includes(f), 'sw.js 목록에만 있고 파일이 없음: ' + f);
});

test('중급 단원 모양: 읽기 글과 읽기 문제(tools/lesson-rules.mjs SHAPES)', () => {
  // 초급 단원 하나(단어 12개, 회화 10줄)를 중급 id로 바꿔 규칙만 본다. 읽기 글은 문화 읽을거리의 문장을 빌린다.
  const base = json('data/lessons/beginner2.json').units.find((u) => u.id === 'b2-u05');
  const r = json('data/culture.json')[0];
  const check = (id, fn) => {
    const u = structuredClone(base);
    u.id = id;
    u.quiz.forEach((q, i) => (q.id = `${id}-q${i + 1}`));
    fn(u);
    return lessonUnitProblems(u);
  };
  const addReading = (u) => {
    u.reading = { title: r.title, lines: r.lines.slice(0, 5) };
    u.quiz[3].reading = true;
    u.quiz[4].reading = true;
  };
  assert.ok(check('i1-u01', () => {}).some((p) => p.includes('항목 없음 reading')), '중급은 읽기 글이 있어야 함');
  assert.deepEqual(check('i1-u01', addReading), []);
  assert.ok(
    check('i1-u01', (u) => {
      addReading(u);
      delete u.quiz[4].reading;
      u.quiz[0].reading = true;
    }).some((p) => p.includes('읽기 글 문제')),
    '읽기 문제는 맨 뒤 두 개',
  );
  assert.ok(check('b2-u05', addReading).some((p) => p.includes('모르는 항목 reading')), '초급에는 읽기 글을 두지 않음');
});

test('그림 유형 문제: 보기 그림 네 장이 있고, 쓰지 않는 그림 파일은 없다', () => {
  const bp = json('data/topik/blueprint.json');
  const imageTypes = [...bp.sections.flatMap((s) => s.groups), ...bp.topik2listening.groups].filter((g) => g.image).map((g) => g.type);
  const units = [...json('data/topik/topik1-listening.json'), ...json('data/topik/topik2-listening.json')].filter((u) => imageTypes.includes(u.type));
  const want = units.flatMap((u) => [1, 2, 3, 4].map((n) => `img/topik/${u.id}-${n}.webp`));
  const have = walk('img/topik');
  for (const f of want) assert.ok(have.includes(f), '그림이 없음: ' + f);
  for (const f of have) assert.ok(want.includes(f), '쓰지 않는 그림: ' + f);
  // 보기 글(그림 설명)은 풀기 전에 보이지 않으므로, 해설만 보고도 정답 그림을 알 수 있게 쓴다.
  for (const u of units) assert.ok(u.questions[0].exp.ko.includes('그림'), u.id + ': 해설에 정답 그림 설명');
});

test('TOPIK II 읽기 연습 은행: 형식, 유형, 중복, 화면 글자', () => {
  const bp = json('data/topik/blueprint.json');
  const H = json('data/topik/topik2-reading.json');
  const others = [...json('data/topik/topik1-listening.json'), ...json('data/topik/topik1-reading.json')];
  assert.deepEqual(setProblems([...others, ...H], bp), [], '문제 은행 규칙');
  const ui = json('data/ui.json');
  for (const k of ['topik.reading2', 'topik.reading2.d']) assert.ok(ui[k], '화면 글자 없음: ' + k);
  for (const g of bp.topik2.groups) assert.ok(bp.types[g.type], '구성표에 없는 유형 ' + g.type);
  const ids = new Set(others.map((u) => u.id));
  for (const u of H) {
    assert.ok(!ids.has(u.id), '중복 id ' + u.id);
    assert.ok(/^t2-H\d+-\d{2}$/.test(u.id) && bp.types[u.type], u.id + ': id와 유형');
    checkQuizUnit(u, u.id);
    assert.ok(typeof u.passage === 'string' && u.passage.trim(), u.id + ': 지문');
  }
  assert.ok(H.reduce((s, u) => s + u.questions.length, 0) >= 30, 'TOPIK II 읽기 30문제 이상');
});

test('TOPIK II 듣기 연습 은행(시범): 형식, 유형, 대본, 화면 글자', () => {
  const bp = json('data/topik/blueprint.json');
  const K = json('data/topik/topik2-listening.json');
  const others = [...json('data/topik/topik1-listening.json'), ...json('data/topik/topik1-reading.json'), ...json('data/topik/topik2-reading.json')];
  assert.deepEqual(setProblems([...others, ...K], bp), [], '문제 은행 규칙');
  const ui = json('data/ui.json');
  for (const k of ['topik.listening2', 'topik.listening2.d']) assert.ok(ui[k], '화면 글자 없음: ' + k);
  const types = new Set(bp.topik2listening.groups.map((g) => g.type));
  for (const u of K) {
    assert.ok(types.has(u.type), u.id + ': 모르는 유형');
    assert.match(u.id, /^t2-K\d-\d{2}$/);
    assert.ok(Array.isArray(u.script) && u.script.length >= 3, u.id + ': 대본 없음');
  }
  assert.ok(K.length >= 5);
});

test('TOPIK II 모의시험: 정식은 듣기·읽기 50문항씩 200점, 축소판 30문항, 급수 없음', async () => {
  const { buildExam, canFull, grade, rngFrom } = await import('../js/exam.js');
  const bp = json('data/topik/topik2-exam.json');
  const bank = [...json('data/topik/topik2-listening.json'), ...json('data/topik/topik2-reading.json')];
  const units = new Map(bank.map((u) => [u.id, u]));
  assert.ok(canFull(bp, bank), '정식 시험을 채울 만큼 문제가 있어야 함');
  const full = buildExam({ blueprint: bp, bank, mode: 'full', rng: rngFrom(7) });
  assert.equal(full.short, false);
  assert.deepEqual(full.sections.map((s) => [s.id, s.items.length, s.minutes]), [['listening', 50, 60], ['reading', 50, 70]]);
  assert.ok(full.sections.every((s) => s.items.every((it) => it.pts === 2)));
  assert.equal(new Set(full.sections.flatMap((s) => s.items.map((it) => it.qid))).size, 100, '같은 문항이 두 번 나오면 안 됨');
  const all = {};
  for (const s of full.sections) for (const it of s.items) all[it.qid] = units.get(it.unitId).questions[it.qi].answer;
  const res = grade(full, all, (id) => units.get(id), bp);
  assert.equal(res.converted, 200);
  assert.equal(res.outOf, 200);
  assert.equal(res.grade, null, '쓰기가 없으니 급수는 내지 않음');
  const mini = buildExam({ blueprint: bp, bank, mode: 'mini', rng: rngFrom(3) });
  assert.equal(mini.short, false);
  assert.deepEqual(mini.sections.map((s) => s.items.length), [15, 15]);
  const ui = json('data/ui.json');
  for (const k of ['topik2.mock.d', 'topik2.fullNote', 'topik2.miniNote']) assert.ok(ui[k], '화면 글자 없음: ' + k);
});

test('TOPIK II 모의시험: 세 번 연속으로 새 묶음만 나오고, 뒤 번호에는 긴 글이 나온다', async () => {
  const { buildExam, rngFrom } = await import('../js/exam.js');
  const bp = json('data/topik/topik2-exam.json');
  const bank = [...json('data/topik/topik2-listening.json'), ...json('data/topik/topik2-reading.json')];
  const units = new Map(bank.map((u) => [u.id, u]));
  const seen = new Set();
  for (let round = 1; round <= 3; round++) {
    const exam = buildExam({ blueprint: bp, bank, mode: 'full', rng: rngFrom(round), avoid: new Set(seen) });
    for (const sec of exam.sections) {
      for (const id of new Set(sec.items.map((x) => x.unitId))) {
        assert.ok(!seen.has(id), `${round}번째 시험에 이미 나온 묶음: ${id}`);
        seen.add(id);
      }
      for (const g of bp.sections.find((s) => s.id === sec.id).groups)
        for (const it of sec.items.slice(g.from - 1, g.to)) {
          if (sec.id === 'listening' && it.no > 40) assert.equal(units.get(it.unitId).type, 'K8', `듣기 ${it.no}번은 강연`);
          const n = (units.get(it.unitId).passage || '').length;
          if (g.minLen) assert.ok(n >= g.minLen, `${it.no}번 글이 짧음: ${it.unitId}`);
          if (g.maxLen) assert.ok(n <= g.maxLen, `${it.no}번 글이 김: ${it.unitId}`);
        }
    }
  }
});

test('TOPIK II 쓰기 연습: 문제 형식, 모범 답안 길이와 말투, 화면 글자', async () => {
  const { charCount, chartMarkup, talkEndings } = await import('../js/views/write.js');
  assert.equal(charCount('가 나\n다'), 4, '띄어쓰기는 세고 줄바꿈은 세지 않음');
  assert.equal(talkEndings('좋아요. 좋다. 합니다.\n그렇습니다'), 3);
  assert.equal(talkEndings('그런 것은 아니다. 갑니다. 먹었습니다. 어니다'), 2, "'아니다'는 글말이라 세지 않음");
  const W = json('data/topik/topik2-writing.json');
  const ui = json('data/ui.json');
  const L = ['ko', 'vi', 'th', 'my', 'lo', 'en'];
  for (const [k, t] of Object.entries(W.types)) {
    for (const l of L) assert.ok(t.name[l] && t.guide[l], k + ': 이름·안내 ' + l);
    for (const c of t.checks) for (const l of L) assert.ok(ui['write.chk.' + c] && ui['write.chk.' + c][l], '점검 글자 없음: ' + c + ' ' + l);
  }
  const ids = new Set();
  for (const it of W.items) {
    const t = W.types[it.type];
    assert.ok(t, it.id + ': 모르는 유형');
    assert.ok(/^t2-W[1-4]-\d{2}$/.test(it.id) && !ids.has(it.id), it.id + ': id');
    ids.add(it.id);
    assert.ok(it.words.length >= 3, it.id + ': 단어');
    for (const w of it.words) for (const l of L) assert.ok(w[l], it.id + ' ' + w.ko + ': ' + l);
    if (it.blanks) {
      assert.deepEqual(it.blanks.map((b) => b.mark), ['㉠', '㉡'], it.id);
      for (const b of it.blanks) assert.ok(it.text.includes(`( ${b.mark} )`) && b.model, it.id + ': 빈칸 ' + b.mark);
      if (it.type === 'W2') for (const b of it.blanks) assert.equal(talkEndings(b.model), 0, it.id + ': 52번 답은 -다 글말');
      if (it.type === 'W1') for (const b of it.blanks) assert.ok(/니다$/.test(b.model), it.id + ': 51번 답은 -습니다 말투');
    } else {
      const n = charCount(it.model);
      assert.ok(n >= t.range[0] && n <= t.range[1], `${it.id}: 모범 답안 ${n}자`);
      assert.equal(talkEndings(it.model), 0, it.id + ': 모범 답안에 -요/-습니다');
    }
    if (it.type === 'W3') assert.ok(it.chart && it.chart.series.every((s) => s.values.length === it.chart.labels.length), it.id + ': 자료');
    if (it.type === 'W3') assert.equal((chartMarkup(it.chart).match(/<circle|<rect [^>]*rx=/g) || []).length, it.chart.series.length * it.chart.labels.length, it.id + ': 그래프에 모든 값이 그려진다');
    if (it.type === 'W4') assert.equal(it.points.length, 3, it.id + ': 질문 세 개');
  }
  for (const k of ['W1', 'W2', 'W3', 'W4']) assert.ok(W.items.filter((it) => it.type === k).length >= 3, k + ' 문제 수');
  for (const k of ['topik.writing2', 'topik.writing2.d', 'write.done', 'write.paper', 'write.model', 'write.send', 'write.talk', 'write.count']) assert.ok(ui[k], '화면 글자 없음: ' + k);
});

test('기록 합치기: 쓰기 연습은 더 새로운 쪽을 고른다', async () => {
  const store = await import('../js/store.js');
  const a = store.normalize({ writing: { x: { text: 'old', at: 1 }, y: { text: 'mine', at: 5 } } });
  const m = store.merge(a, { writing: { x: { text: 'new', at: 2 }, y: { text: 'theirs', at: 3 }, z: { text: 'z', at: 1 } } });
  assert.deepEqual([m.writing.x.text, m.writing.y.text, m.writing.z.text], ['new', 'mine', 'z']);
  assert.deepEqual(store.normalize({}).writing, {});
});
