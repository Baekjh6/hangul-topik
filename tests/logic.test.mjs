// 계산 부분 자동 검사. 실행: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { nativeAge, fill, fillParts, particleProblems } from '../js/personalize.js';
import * as store from '../js/store.js';
import { paperBlocks, buildExam, grade, canFull, rngFrom, gradeFor, slotType, byType } from '../js/exam.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));
const blueprint = json('data/topik/blueprint.json');
const bank = [...json('data/topik/topik1-listening.json'), ...json('data/topik/topik1-reading.json')];
const units = new Map(bank.map((u) => [u.id, u]));
const getUnit = (id) => units.get(id);

test('나이를 고유어 수로 바꾼다', () => {
  assert.equal(nativeAge(28), '스물여덟');
  assert.equal(nativeAge(20), '스무');
  assert.equal(nativeAge(21), '스물한');
  assert.equal(nativeAge(1), '한');
  assert.equal(nativeAge(30), '서른');
  assert.equal(nativeAge(45), '마흔다섯');
  assert.equal(nativeAge(99), '아흔아홉');
});

test('이름·나이·나라를 문장에 넣는다', () => {
  const p = { country: 'vn', name: 'Mai', nameKo: '마이', partner: 'Minsu', partnerKo: '', age: 28, rel: 'husband' };
  assert.equal(fill('제 이름은 {learner}입니다.', p), '제 이름은 마이입니다.');
  assert.equal(fill('{partner} 씨, 저는 {age} 살입니다.', p), 'Minsu 씨, 저는 스물여덟 살입니다.');
  assert.equal(fill('{country}에서 왔어요.', p), '베트남에서 왔어요.');
  assert.equal(fill('Tôi {age} tuổi, đến từ {country}. Tên tôi là {learner}.', p, 'vi'), 'Tôi 28 tuổi, đến từ Việt Nam. Tên tôi là Mai.');
  assert.equal(fill('{country}에서 왔어요.', { country: 'other', countryText: '' }), '외국에서 왔어요.');
  assert.deepEqual(
    fillParts('{learner} 씨!', p).map((x) => x.hl),
    [true, false],
  );
});

test('이름 뒤에 받침에 따라 바뀌는 조사가 오면 잡아낸다', () => {
  assert.equal(particleProblems('{learner} 씨는 학생이에요.').length, 0);
  assert.equal(particleProblems('제 이름은 {learner}입니다.').length, 0);
  assert.equal(particleProblems('{partner} 씨, 안녕하세요?').length, 0);
  assert.equal(particleProblems('{learner}는 학생이에요.').length, 1);
  assert.equal(particleProblems('{partner}가 왔어요.').length, 1);
  assert.equal(particleProblems('저는 {learner}예요.').length, 1);
});

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

test('기록을 저장하고 다시 읽는다', () => {
  const st = fakeStorage();
  store.init(st);
  store.update((s) => {
    s.profile = { country: 'vn', name: 'Mai', partner: 'Minsu', rel: 'husband', age: 28 };
  });
  store.setProgress('h01', { score: 8, total: 8 });
  assert.equal(store.init(st).profile.name, 'Mai');
  assert.equal(store.get().progress.h01.score, 8);
});

test('틀린 문제는 오답노트에, 그 단어는 단어장에 들어간다', () => {
  store.init(fakeStorage());
  const u = bank[0];
  const added = store.markWrong(u.id + '#0', { unitId: u.id, qi: 0, src: 'exam', chosen: 9, vocab: u.vocab });
  assert.equal(added, u.vocab.length);
  assert.equal(store.openWrongIds().length, 1);
  assert.equal(store.get().words[u.vocab[0].ko].src, 'wrong');
  // 같은 문제를 또 틀리면 횟수만 늘고 단어는 다시 넣지 않는다.
  assert.equal(store.markWrong(u.id + '#0', { unitId: u.id, qi: 0, src: 'exam', chosen: 9, vocab: u.vocab }), 0);
  assert.equal(store.get().wrong[u.id + '#0'].count, 2);
  store.solveWrong(u.id + '#0');
  assert.equal(store.openWrongIds().length, 0);
});

test('내보낸 기록을 다시 불러오고, 다른 파일은 거부한다', () => {
  store.init(fakeStorage());
  store.update((s) => {
    s.profile = { country: 'th', name: 'Ploy', partner: 'Jun', rel: 'friend', age: 31 };
    s.active = { id: 'x' };
  });
  store.addWord({ ko: '사과', vi: 'quả táo', th: 'แอปเปิล', my: 'ပန်းသီး', lo: 'ໝາກແອັບເປິ້ນ', en: 'apple' });
  const text = store.exportJson();
  const back = store.parseImport(text);
  assert.equal(back.profile.name, 'Ploy');
  assert.equal(back.active, null);
  assert.ok(back.words['사과']);
  assert.throws(() => store.parseImport('{"hello":1}'));
  assert.throws(() => store.parseImport('not json'));
});

test('두 기기의 기록을 합친다', () => {
  const a = store.normalize({
    profile: { name: 'A' },
    progress: { h01: { score: 3, at: 10 } },
    exams: [{ id: 'e1', at: 5 }],
    wrong: { q1: { count: 1, at: 10, solved: false } },
    words: { 사과: { ko: '사과', at: 1, known: false } },
  });
  const b = store.normalize({
    profile: { name: 'B' },
    progress: { h01: { score: 7, at: 20 }, h02: { score: 5, at: 3 } },
    exams: [
      { id: 'e1', at: 5 },
      { id: 'e2', at: 9 },
    ],
    wrong: { q1: { count: 3, at: 30, solved: true }, q2: { count: 1, at: 1, solved: false } },
    words: { 사과: { ko: '사과', at: 9, known: true }, 물: { ko: '물', at: 2, known: false } },
  });
  const m = store.merge(a, b);
  assert.equal(m.profile.name, 'A');
  assert.equal(m.progress.h01.score, 7);
  assert.ok(m.progress.h02);
  assert.deepEqual(
    m.exams.map((e) => e.id),
    ['e1', 'e2'],
  );
  assert.equal(m.wrong.q1.solved, true);
  assert.equal(m.wrong.q1.count, 3);
  assert.ok(m.wrong.q2);
  assert.equal(m.words['사과'].known, true);
  assert.ok(m.words['물']);
});

test('시험 구성표: 실제 TOPIK I와 같은 문항 수·시간·배점', () => {
  const [L, R] = blueprint.sections;
  const count = (s) => s.groups.reduce((n, g) => n + (g.to - g.from + 1), 0);
  const points = (s) => s.groups.reduce((n, g) => n + g.points.reduce((a, b) => a + b, 0), 0);
  assert.equal(count(L), 30);
  assert.equal(count(R), 40);
  assert.equal(points(L), 100);
  assert.equal(points(R), 100);
  assert.equal(L.minutes + R.minutes, 100);
  for (const s of blueprint.sections) for (const g of s.groups) assert.equal(g.points.length, g.to - g.from + 1, g.type);
  assert.equal(gradeFor(blueprint, 79), 0);
  assert.equal(gradeFor(blueprint, 80), 1);
  assert.equal(gradeFor(blueprint, 139), 1);
  assert.equal(gradeFor(blueprint, 140), 2);
});

test('축소판 모의시험: 문항 수와 시간이 같은 비율로 줄고, 묶음이 겹치지 않는다', () => {
  const exam = buildExam({ blueprint, bank, mode: 'mini', rng: rngFrom(1) });
  const [L, R] = exam.sections;
  assert.equal(L.items.length, 10);
  assert.equal(R.items.length, 14);
  assert.equal(L.minutes, 13);
  assert.equal(R.minutes, 21);
  assert.equal(exam.count, 24);
  assert.equal(exam.short, false);
  const all = [...L.items, ...R.items];
  assert.deepEqual(
    all.map((x) => x.no),
    Array.from({ length: 24 }, (_, i) => i + 1),
  );
  const perUnit = {};
  for (const it of all) perUnit[it.unitId] = (perUnit[it.unitId] || 0) + 1;
  for (const [id, n] of Object.entries(perUnit)) assert.equal(n, getUnit(id).questions.length, id);
  for (const it of L.items) assert.ok(it.type.startsWith('L'));
  for (const it of R.items) assert.ok(it.type.startsWith('R'));
  // 한 묶음의 문제는 붙어 있어야 한다.
  for (let i = 1; i < all.length; i++) if (all[i].qi > 0) assert.equal(all[i - 1].unitId, all[i].unitId);
});

test('시험지 모양: 같은 유형은 한 덩어리, 두 물음 묶음은 따로, 문항은 빠짐없이 한 번씩', () => {
  const exam = buildExam({ blueprint, bank, mode: 'full', rng: rngFrom(3) });
  for (const sec of exam.sections) {
    const blocks = paperBlocks(sec.items);
    assert.deepEqual(blocks.flatMap((b) => b.items.map((x) => x.no)), sec.items.map((x) => x.no));
    for (const b of blocks) {
      assert.ok(b.items.every((x) => x.type === b.type));
      if (b.unitId) assert.ok(b.items.length === 2 && b.items.every((x) => x.unitId === b.unitId));
      if (b.pts != null) assert.ok(b.items.every((x) => x.pts === b.pts));
    }
  }
  // 실제 시험처럼 듣기는 1~4번이 첫 덩어리이고 배점이 섞여 있어 문항마다 점수를 적는다.
  const [first] = paperBlocks(exam.sections[0].items);
  assert.deepEqual([first.items.length, first.pts], [4, null]);
});

test('다시 풀면 문제가 새로 뽑히고, 직전에 푼 묶음은 뒤로 밀린다', () => {
  const first = buildExam({ blueprint, bank, mode: 'mini', rng: rngFrom(7) });
  const ids = (e) => e.sections.flatMap((s) => s.items.map((i) => i.unitId));
  const second = buildExam({ blueprint, bank, mode: 'mini', rng: rngFrom(8), avoid: new Set(ids(first)) });
  const overlap = ids(second).filter((id) => ids(first).includes(id)).length;
  assert.ok(overlap < ids(first).length, '두 시험이 완전히 같으면 안 된다');
  const seeds = new Set([1, 2, 3, 4, 5].map((s) => ids(buildExam({ blueprint, bank, mode: 'mini', rng: rngFrom(s) })).join()));
  assert.ok(seeds.size > 1);
});

test('읽기만 보는 시험, 그리고 문제 은행 크기에 따라 정식 시험이 열린다', () => {
  const exam = buildExam({ blueprint, bank, mode: 'mini', only: ['reading'], rng: rngFrom(3) });
  assert.equal(exam.sections.length, 1);
  assert.equal(exam.sections[0].items[0].no, 1);
  const small = bank.filter((u) => /-0[12]$/.test(u.id));
  assert.equal(canFull(blueprint, small), false, '문제 은행이 작을 때는 축소판만 열린다');
  assert.equal(canFull(blueprint, bank), true, '지금 은행으로는 정식 시험을 낼 수 있어야 한다');
  assert.equal(canFull(blueprint, bank, ['reading']), true);
});

test('정식 모의시험: 실제와 같은 70문항·100분·200점이고, 네 번 연속으로 새 묶음만 나온다', () => {
  const ids = (e) => e.sections.flatMap((s) => s.items.map((i) => i.unitId));
  const seen = new Set();
  for (let round = 1; round <= 4; round++) {
    const exam = buildExam({ blueprint, bank, mode: 'full', rng: rngFrom(round), avoid: seen });
    const [L, R] = exam.sections;
    assert.equal(exam.short, false);
    assert.equal(L.items.length, 30);
    assert.equal(R.items.length, 40);
    assert.equal(L.minutes, 40);
    assert.equal(R.minutes, 60);
    assert.equal(L.items.reduce((s, i) => s + i.pts, 0), 100);
    assert.equal(R.items.reduce((s, i) => s + i.pts, 0), 100);
    assert.deepEqual(
      [...L.items, ...R.items].map((x) => x.no),
      Array.from({ length: 70 }, (_, i) => i + 1),
    );
    // 실제 시험의 번호 자리에 맞는 유형이 온다. 그림 유형 15~16번도 지금 은행에는 그림 문제가 있어 그대로 나온다.
    for (const sec of blueprint.sections)
      for (const g of sec.groups)
        for (let no = g.from; no <= g.to; no++) {
          const it = [...L.items, ...R.items][no - 1];
          assert.equal(it.type, g.type, `${no}번 유형`);
        }
    const now = [...new Set(ids(exam))];
    for (const id of now) assert.ok(!seen.has(id), `${round}번째 시험에 이미 나온 묶음이 또 나옴: ${id}`);
    for (const id of now) seen.add(id);
  }
});

test('채점: 환산 점수와 예상 급수', () => {
  const exam = buildExam({ blueprint, bank, mode: 'mini', rng: rngFrom(11) });
  const items = exam.sections.flatMap((s) => s.items);
  const right = Object.fromEntries(items.map((it) => [it.qid, getUnit(it.unitId).questions[it.qi].answer]));
  const perfect = grade(exam, right, getUnit, blueprint);
  assert.equal(perfect.converted, 200);
  assert.equal(perfect.outOf, 200);
  assert.equal(perfect.grade, 2);
  assert.equal(perfect.wrong.length, 0);
  const none = grade(exam, {}, getUnit, blueprint);
  assert.equal(none.converted, 0);
  assert.equal(none.grade, 0);
  assert.equal(none.wrong.length, 24);
  const half = { ...right };
  exam.sections[0].items.forEach((it) => delete half[it.qid]);
  const res = grade(exam, half, getUnit, blueprint);
  assert.equal(res.sections[0].converted, 0);
  assert.equal(res.sections[1].converted, 100);
  assert.equal(res.grade, 1);
  const readingOnly = buildExam({ blueprint, bank, mode: 'mini', only: ['reading'], rng: rngFrom(2) });
  assert.equal(grade(readingOnly, {}, getUnit, blueprint).grade, null, '영역이 빠진 시험은 급수를 내지 않는다');
});

test('그림 유형 자리: 그림 문제가 모자라면 대화 유형으로 바꿔 낸다', () => {
  const g = blueprint.sections[0].groups.find((x) => x.image);
  assert.equal(slotType(g, byType(bank)), g.type, '지금 은행에는 그림 문제가 넉넉하다');
  const noPics = bank.filter((u) => u.type !== g.type);
  assert.equal(slotType(g, byType(noPics)), g.fallback);
  const exam = buildExam({ blueprint, bank: noPics, mode: 'full', rng: rngFrom(5) });
  const it = exam.sections[0].items[g.from - 1];
  assert.equal(it.type, g.fallback, '그림 문제가 없으면 15번 자리는 대화 문제');
  assert.equal(exam.sections[0].items.length, 30);
});
