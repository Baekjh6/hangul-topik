// 인쇄용 시험지: 표지, 문제지, 답안지, 정답표를 A4로 인쇄한다. 듣기는 이 화면에서 이어서 들으며 종이에 푼다.
// 주소의 끝(씨앗 글자)이 같으면 같은 문제가 나온다. 은행이 바뀌면 달라질 수 있어 정답표도 같이 인쇄하게 한다.
import { h, add, clear, icon } from '../ui.js';
import { bi, ko } from '../i18n.js';
import * as tts from '../tts.js';
import { D, getUnit, isListening, blueprintOf, bankOf } from '../data.js';
import { pageHead, scriptEl, trEl } from '../components.js';
import { buildExam, canFull, rngFrom } from '../exam.js';
import { paperSection, listenRunner } from '../paper.js';
import { chartEl, instText, writeItems } from './write.js';

const MARK = ['①', '②', '③', '④'];
const newSeed = () => Math.floor(Math.random() * 36 ** 4).toString(36).padStart(4, '0');

// 격자: 원고지(한 줄 25칸, 100자마다 글자 수)
function manuscript(cells) {
  const rows = cells / 25;
  return h(
    'div',
    { class: 'ms', 'aria-label': `${cells}칸 원고지` },
    Array.from({ length: rows }, (_, r) => h('div', { class: 'ms-row' }, Array.from({ length: 25 }, () => h('i')), (r + 1) % 4 === 0 ? h('span', null, String((r + 1) * 25)) : null)),
  );
}

function writingPaper(title, items) {
  return h(
    'article',
    { class: 'sheet-paper' },
    h('header', { class: 'p-head' }, h('span', { class: 'p-head-l' }, '연습용 시험지'), h('h2', null, title + '  쓰기'), h('span', { class: 'p-head-r' }, '51번~54번 · 50분')),
    items.map((it, i) => {
      const t = D.writing.types[it.type];
      const head = i === 0 ? `※ [51~52] ${t.inst} (각 ${t.pts}점)` : i === 1 ? null : `※ [${t.no}] ${instText(t, it)} (${t.pts}점)`;
      return h(
        'section',
        { class: 'p-block' },
        head ? h('p', { class: 'p-inst' }, head) : null,
        h(
          'div',
          { class: 'p-item' },
          h('span', { class: 'p-no' }, t.no + '.'),
          h(
            'div',
            { class: 'p-body' },
            it.text ? h('div', { class: 'passage box' }, it.text) : null,
            it.chart ? chartEl(it.chart) : null,
            it.lead ? h('div', { class: 'passage box' }, it.lead, h('ul', { class: 'w-points' }, it.points.map((p) => h('li', null, p)))) : null,
          ),
        ),
      );
    }),
  );
}

function omrSheet(title, exam, no) {
  return h(
    'article',
    { class: 'sheet-paper p-omr' },
    h('header', { class: 'p-head' }, h('span', { class: 'p-head-l' }, '연습용 답안지'), h('h2', null, title), h('span', { class: 'p-head-r' }, no)),
    h('p', { class: 'p-name' }, '이름 ', h('i'), ' 날짜 ', h('i')),
    exam.sections.map((s) =>
      h(
        'section',
        null,
        h('h3', null, ko('topik.' + s.id)),
        h('div', { class: 'p-omr-grid' }, s.items.map((it) => h('div', { class: 'p-omr-row' }, h('b', null, it.no), [1, 2, 3, 4].map((n) => h('span', { class: 'p-mark' }, String(n)))))),
      ),
    ),
  );
}

function writingSheet(title, no) {
  const line = (q) => h('div', { class: 'p-line' }, h('b', null, q), ['㉠', '㉡'].map((m) => h('p', null, m, h('i'))));
  const head = () => h('header', { class: 'p-head' }, h('span', { class: 'p-head-l' }, '연습용 답안지'), h('h2', null, title + '  쓰기'), h('span', { class: 'p-head-r' }, no));
  return [
    h('article', { class: 'sheet-paper' }, head(), line('51'), line('52'), h('p', { class: 'p-inst' }, '53  (200~300자)'), manuscript(300)),
    h('article', { class: 'sheet-paper' }, head(), h('p', { class: 'p-inst' }, '54  (600~700자)'), manuscript(700)),
  ];
}

function keySheet(title, exam, writing, no, full) {
  return h(
    'article',
    { class: 'sheet-paper p-key' },
    h('header', { class: 'p-head' }, h('span', { class: 'p-head-l' }, '정답과 배점'), h('h2', null, title), h('span', { class: 'p-head-r' }, no)),
    exam.sections.map((s) =>
      h(
        'section',
        null,
        h('h3', null, ko('topik.' + s.id)),
        h('div', { class: 'p-key-grid' }, s.items.map((it) => h('span', null, h('b', null, it.no), ' ' + MARK[getUnit(it.unitId).questions[it.qi].answer - 1], h('small', null, ` ${it.pts}점`)))),
      ),
    ),
    writing.length
      ? h(
          'section',
          null,
          h('h3', null, '쓰기 모범 답안'),
          writing.map((it) =>
            h('div', { class: 'p-exp' }, it.blanks ? [h('b', null, D.writing.types[it.type].no + '. '), it.blanks.map((b) => h('p', null, b.mark + ' ' + b.model))] : h('p', { class: 'passage' }, h('b', null, D.writing.types[it.type].no + '. '), it.model)),
          ),
        )
      : null,
    full
      ? exam.sections.map((s) =>
          h(
            'section',
            null,
            h('h3', null, ko('topik.' + s.id) + ' 해설'),
            s.items.map((it) => {
              const u = getUnit(it.unitId);
              const q = u.questions[it.qi];
              return h('div', { class: 'p-exp' }, h('p', null, h('b', null, `${it.no}. ${MARK[q.answer - 1]} `), q.exp.ko), trEl(q.exp), it.qi === 0 ? scriptEl(u) : null);
            }),
          ),
        )
      : null,
  );
}

// #/paper/1/full/ab12 : 시험 종류 / 정식·축소판 / 씨앗
export function paperView(which, mode, seed) {
  const examId = which === '2' ? 'topik2' : 'topik1';
  const blueprint = blueprintOf(examId);
  const bank = bankOf(examId);
  const okFull = canFull(blueprint, bank);
  const m = mode === 'mini' || !okFull ? 'mini' : 'full';
  if (!seed) {
    location.replace(`#/paper/${which}/${m}/${newSeed()}`);
    return { el: h('div'), nav: 'topik' };
  }
  const rng = rngFrom(parseInt(seed, 36) || 1);
  const exam = buildExam({ blueprint, bank, mode: m, rng });
  const writing = examId === 'topik2' && m === 'full' && D.writing ? ['W1', 'W2', 'W3', 'W4'].map((t) => writeItems(t)).filter((l) => l.length).map((l) => l[Math.floor(rng() * l.length)]) : [];
  const title = examId === 'topik2' ? 'TOPIK Ⅱ' : 'TOPIK Ⅰ';
  const no = `${which}-${m === 'full' ? 'A' : 'B'}-${seed}`;
  const noSound = tts.status() === 'none';
  const listen = exam.sections.find((s) => s.id === 'listening');

  const runBtn = h('button', { class: 'btn', type: 'button', onclick: () => (runner.on ? runner.stop() : (Object.keys(plays).forEach((k) => delete plays[k]), runner.start())) });
  const runInfo = h('span', { class: 'run-now', 'aria-live': 'polite' });
  const plays = {};
  const paintRun = (now) => {
    clear(runBtn);
    add(runBtn, now ? null : icon('play'), h('span', null, ko(now ? 'paper.pause' : 'paper.run')));
    runInfo.textContent = now ? ko('paper.now', { n: now.no }) : '';
  };
  const runner = listenRunner(listen ? listen.items : [], {
    left: (id) => 2 - (plays[id] || 0),
    onPlay: (id) => {
      plays[id] = (plays[id] || 0) + 1;
    },
    onState: paintRun,
  });
  paintRun(null);

  const keyBox = h('div', null, keySheet(title, exam, writing, no, false));
  const withExp = h('input', {
    type: 'checkbox',
    onchange: (e) => {
      clear(keyBox);
      keyBox.append(keySheet(title, exam, writing, no, e.target.checked));
    },
  });
  // 종이에는 듣기 단추가 나오지 않는다. 화면에서는 그 문제만 다시 들을 수 있다.
  const oneListen = (unit) =>
    isListening(unit) && !noSound
      ? h(
          'button',
          {
            class: 'btn p-say',
            type: 'button',
            onclick: () => {
              runner.stop();
              tts.speakScript(unit.script);
            },
          },
          icon('play'),
          h('span', null, ko('exam.play')),
        )
      : null;

  const total = exam.sections.map((s) => [ko('topik.' + s.id), s.items.length, s.minutes]);
  if (writing.length) total.splice(1, 0, ['쓰기', writing.length, 50]);
  const cover = h(
    'article',
    { class: 'sheet-paper p-cover' },
    h('p', { class: 'p-cover-s' }, '한글·TOPIK 앱'),
    h('h2', null, title),
    h('p', { class: 'p-cover-t' }, '연습용 모의시험'),
    h('table', null, h('thead', null, h('tr', null, ['영역', '문항 수', '시간'].map((t) => h('th', null, t)))), h('tbody', null, total.map((r) => h('tr', null, h('td', null, r[0]), h('td', null, r[1] + '문항'), h('td', null, r[2] + '분'))))),
    h('p', { class: 'p-name' }, '이름 ', h('i'), ' 날짜 ', h('i')),
    h(
      'ol',
      { class: 'p-cover-r' },
      ['시험을 시작하기 전에는 문제지를 넘기지 마십시오.', '답은 답안지에 하나만 표시하십시오.', '듣기는 앱에서 ‘이어 듣기’를 눌러 놓고 푸십시오. 문제마다 두 번 읽습니다.', '정답표는 마지막 장에 있습니다. 먼저 떼어 두십시오.'].map((t) => h('li', null, t)),
    ),
    h('p', { class: 'p-cover-n' }, `시험지 번호 ${no}`),
    h('p', { class: 'p-cover-n' }, '이 시험지는 앱에서 새로 만든 연습 문제이며, 공식 TOPIK 문제지가 아닙니다.'),
  );
  const sheets = exam.sections.map((s) => paperSection(blueprint.title, s, { listen: s.id === 'listening' ? oneListen : null }).el);
  if (writing.length) sheets.splice(1, 0, writingPaper(title, writing));

  const seg = (x) => h('a', { class: 'seg-btn' + (x === m ? ' on' : ''), href: `#/paper/${which}/${x}/${seed}`, 'aria-current': x === m ? 'true' : null }, bi('topik.' + x));
  const el = h(
    'div',
    { class: 'page paper-page' },
    h(
      'div',
      { class: 'no-print paper-tools' },
      pageHead(bi('paper.title'), '#/topik'),
      h('p', { class: 'desc' }, bi('paper.d')),
      okFull ? h('div', { class: 'seg' }, seg('full'), seg('mini')) : null,
      h('label', { class: 'paper-chk' }, withExp, bi('paper.exp')),
      h(
        'div',
        { class: 'btn-row' },
        h('button', { class: 'btn primary', type: 'button', onclick: () => window.print() }, bi('paper.print')),
        h('a', { class: 'btn', href: `#/paper/${which}/${m}/${newSeed()}` }, bi('paper.new')),
      ),
      runner.has && !noSound ? h('div', { class: 'run-bar' }, runBtn, runInfo, h('p', { class: 'desc' }, bi('paper.run.d'))) : null,
      h('p', { class: 'note' }, bi('paper.keep')),
    ),
    cover,
    sheets,
    omrSheet(title, exam, no),
    writing.length ? writingSheet(title, no) : null,
    keyBox,
  );
  return { el, nav: 'topik', cleanup: () => runner.stop() };
}
