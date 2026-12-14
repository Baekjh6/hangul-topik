// 시험지 모양으로 그리기와 듣기 이어 듣기. 모의시험 화면과 인쇄용 시험지가 같이 쓴다.
import { h } from './ui.js';
import * as tts from './tts.js';
import { getUnit, isListening, picsOf, typeInfo } from './data.js';
import { paperBlocks } from './exam.js';
import { passageEl } from './components.js';

const MARK = ['①', '②', '③', '④'];
const roman = (title) => title.replace(/\bII\b/, 'Ⅱ').replace(/\bI\b/, 'Ⅰ');

// TOPIK I의 <보기>. 실제 시험처럼 푸는 방법을 먼저 보여 준다(문장은 앱에서 새로 썼다).
const EXAMPLES = {
  L1: { lines: ['가: 이 사람이 동생이에요?', '나: ________________'], opts: ['네, 동생이에요.', '네, 동생이 와요.', '아니요, 동생이 많아요.', '아니요, 동생이 좋아요.'], a: 1 },
  L2: { lines: ['가: 저 먼저 갈게요.', '나: ________________'], opts: ['네, 들어오세요.', '네, 안녕히 가세요.', '잘 먹겠습니다.', '처음 뵙겠습니다.'], a: 2 },
  L3: { lines: ['가: 이 책을 빌리고 싶어요.', '나: 네, 학생증을 보여 주세요.'], opts: ['은행', '도서관', '식당', '공항'], a: 2 },
  L4: { lines: ['가: 저는 스무 살이에요.', '나: 저는 열아홉 살이에요.'], opts: ['나이', '이름', '고향', '취미'], a: 1 },
  L6: { lines: ['여자: 어제 뭐 했어요?', '남자: 집에서 책을 읽었어요.'], opts: ['남자는 집에 있었습니다.', '남자는 책을 샀습니다.', '여자는 책을 읽었습니다.', '여자는 도서관에 갔습니다.'], a: 1 },
  R1: { lines: ['오늘은 비가 옵니다. 바람도 붑니다.'], opts: ['날씨', '요일', '가족', '음식'], a: 1 },
  R2: { lines: ['목이 마릅니다. 그래서 (     )을 마십니다.'], opts: ['물', '빵', '옷', '책'], a: 1 },
};

const optClass = (options) => {
  const n = Math.max(...options.map((o) => o.length));
  return n <= 9 ? ' two' : n <= 20 ? ' mid' : '';
};

function exampleEl(type) {
  const ex = EXAMPLES[type];
  if (!ex) return null;
  return h(
    'div',
    { class: 'p-ex' },
    h('p', { class: 'p-ex-t' }, '<보 기>'),
    ex.lines.map((l) => h('p', null, l)),
    h('div', { class: 'p-ex-opts' + optClass(ex.opts) }, ex.opts.map((o, i) => h('span', null, h('span', { class: 'p-mark' + (i + 1 === ex.a ? ' on' : '') }, String(i + 1)), ' ' + o))),
  );
}

function itemEl(it, unit, { pts, answers, onChoose, listen, set }) {
  const q = unit.questions[it.qi];
  const pics = picsOf(unit);
  // 덩어리 지시문과 똑같은 첫 줄은 되풀이하지 않는다(문장 넣기).
  const lines = q.q ? q.q.split('\n').filter((l, i) => i || set || l !== typeInfo(unit.type).inst.ko) : [];
  const point = pts ? h('span', { class: 'p-pts' }, `(${it.pts}점)`) : null;
  // 물음 없이 글만 있는 문제는 배점을 글 끝에 붙인다.
  const passage = set ? null : passageEl(unit);
  const inPassage = passage && !unit.box && !lines.length && point;
  if (inPassage) passage.append(point);
  const opts = h(
    'div',
    { class: 'p-opts' + (pics ? ' pics' : optClass(q.options)), role: 'group', 'aria-label': `${it.no}번` },
    q.options.map((text, i) => {
      const inner = [
        h('span', { class: 'p-mark' }, String(i + 1)),
        pics ? h('img', { src: pics[i], alt: `그림 ${MARK[i]}`, width: 640, height: 640, decoding: 'async' }) : h('span', { class: 'p-opt-t' }, text),
      ];
      return onChoose
        ? h('button', { type: 'button', class: 'p-opt', 'aria-pressed': 'false', onclick: () => onChoose(it.qid, i + 1) }, inner)
        : h('div', { class: 'p-opt' }, inner);
    }),
  );
  const el = h(
    'div',
    { class: 'p-item', id: 'p-' + it.no },
    h('span', { class: 'p-no' }, it.no + '.'),
    h(
      'div',
      { class: 'p-body' },
      set ? null : listen ? listen(unit, [it]) : null,
      lines.map((l, i) => h('p', { class: 'p-q' }, l, i === lines.length - 1 ? point : null)),
      passage,
      lines.length || inPassage ? null : point,
      opts,
    ),
  );
  el.paint = (n) =>
    [...opts.children].forEach((o, i) => {
      o.classList.toggle('on', n === i + 1);
      if (onChoose) o.setAttribute('aria-pressed', String(n === i + 1));
    });
  if (answers) el.paint(answers[it.qid]);
  return el;
}

// 한 영역의 시험지. answers와 onChoose를 주면 보기를 눌러 답을 고른다(없으면 인쇄용).
// listen(unit, items): 듣기 단추 자리에 넣을 것
export function paperSection(title, sec, { answers, onChoose, listen } = {}) {
  const byQid = new Map();
  const first = sec.items[0];
  const last = sec.items[sec.items.length - 1];
  const blocks = paperBlocks(sec.items, (type) => typeInfo(type).inst.ko).map((b) => {
    const range = b.items.length > 1 ? `[${b.items[0].no}~${b.items[b.items.length - 1].no}]` : `[${b.items[0].no}]`;
    const unit = b.unitId ? getUnit(b.unitId) : null;
    const opt = { pts: b.pts == null, answers, onChoose, listen, set: !!unit };
    const els = b.items.map((it) => {
      const el = itemEl(it, getUnit(it.unitId), opt);
      byQid.set(it.qid, el);
      return el;
    });
    return h(
      'section',
      { class: 'p-block' },
      h('p', { class: 'p-inst' }, h('span', null, '※ ' + range), ' ' + typeInfo(b.type).inst.ko, b.pts != null ? ` (${b.items.length > 1 ? '각 ' : ''}${b.pts}점)` : ''),
      exampleEl(b.type),
      unit && listen ? listen(unit, b.items) : null,
      unit ? passageEl(unit) : null,
      els,
    );
  });
  const el = h(
    'article',
    { class: 'sheet-paper' },
    h(
      'header',
      { class: 'p-head' },
      h('span', { class: 'p-head-l' }, '연습용 시험지'),
      h('h2', null, `${roman(title)}  ${sec.id === 'listening' ? '듣기' : '읽기'}`),
      h('span', { class: 'p-head-r' }, `${first.no}번~${last.no}번 · ${sec.minutes}분`),
    ),
    blocks,
  );
  return { el, byQid };
}

// 이어 듣기: 실제 시험처럼 1번부터 차례로 두 번씩 읽는다. 문제 번호를 먼저 말하고, 두 번째 뒤에는 답을 고를 시간을 둔다.
// left(unitId): 앞으로 읽을 수 있는 횟수. onPlay(unitId): 한 번 읽기 시작할 때. onState(now): {no, unitId} 또는 멈추면 null
export function listenRunner(items, { left, onPlay, onState, between = 1500, answer = 5000 }) {
  const list = [];
  for (const it of items) {
    const u = getUnit(it.unitId);
    if (!isListening(u)) continue;
    const l = list[list.length - 1];
    if (l && l.unit === u) l.nos.push(it.no);
    else list.push({ unit: u, nos: [it.no] });
  }
  let my = 0;
  let on = false;
  let lock = null;
  const later = (fn, ms) => {
    const t = my;
    setTimeout(() => t === my && fn(), ms);
  };
  const stop = () => {
    if (!on) return;
    my++;
    on = false;
    tts.stop();
    if (lock) lock.release().catch(() => {});
    lock = null;
    onState(null);
  };
  const step = (i, said) => {
    while (i < list.length && left(list[i].unit.id) <= 0) {
      i++;
      said = false;
    }
    if (i >= list.length) return stop();
    const { unit, nos } = list[i];
    onPlay(unit.id);
    onState({ no: nos[0], unitId: unit.id });
    const head = said ? [] : [{ s: 'N', t: nos.map((n) => n + '번').join(', ') + '.' }];
    tts.speakScript([...head, ...unit.script], {
      onEnd: () => {
        const again = left(unit.id) > 0;
        later(() => step(again ? i : i + 1, again), again ? between : answer);
      },
    });
  };
  return {
    has: list.length > 0,
    get on() {
      return on;
    },
    start() {
      if (on) return;
      my++;
      on = true;
      // 듣는 동안 화면이 꺼지면 소리가 끊기는 기기가 있어서 켜 둔다(못 하는 기기는 그냥 둔다).
      if (navigator.wakeLock) {
        const t = my;
        navigator.wakeLock.request('screen').then((l) => (on && t === my ? (lock = l) : l.release())).catch(() => {});
      }
      step(0, false);
    },
    stop,
  };
}
