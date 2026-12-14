// TOPIK: 모의시험 들어가기, 유형별 연습, 공식 기출문제 링크, 시험 기록.
import { h, add, clear, icon, dateText } from '../ui.js';
import { bi, ko, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D, typeInfo, isListening, picsOf, blueprintOf, bankOf } from '../data.js';
import { pageHead, trEl, questionHead, passageEl, optionsEl, explainEl, listenEl, recordAnswer } from '../components.js';
import { buildExam, canFull, byType, shuffle } from '../exam.js';
import { ttsBanner } from './home.js';
import { writeRows } from './write.js';

// 볼 수 있는 시험 종류(modes)와 지금 고른 것. 문제 은행이 실제 시험만큼 차면 정식도 고를 수 있다.
// examId: 'topik1' 또는 'topik2'. 시험 종류마다 고른 모드(정식/축소판)를 따로 기억한다.
export function examPlan(examId = 'topik1') {
  const blueprint = blueprintOf(examId);
  const bank = bankOf(examId);
  const readingOnly = tts.status() === 'none';
  const only = readingOnly ? ['reading'] : null;
  const size = (mode) => {
    const dry = buildExam({ blueprint, bank, mode, only });
    return { mode, count: dry.count, minutes: dry.minutes };
  };
  const modes = canFull(blueprint, bank, only) ? [size('full'), size('mini')] : [size('mini')];
  const want = store.get().settings[examId === 'topik2' ? 'examMode2' : 'examMode'];
  const chosen = modes.find((m) => m.mode === want) || modes[0];
  return { examId, blueprint, bank, readingOnly, only, modes, ...chosen };
}

export const examHref = (examId) => (examId === 'topik2' ? '#/exam/2' : '#/exam');

export function historyList(limit) {
  const exams = store.get().exams.slice().reverse();
  if (!exams.length) return h('p', { class: 'empty' }, bi('history.empty'));
  return h(
    'ul',
    { class: 'rows' },
    exams.slice(0, limit || exams.length).map((e) =>
      h(
        'li',
        null,
        h(
          'a',
          { class: 'row', href: '#/result/' + e.id },
          h('span', { class: 'row-text' }, h('b', null, `${e.result.converted} / ${e.result.outOf}`), h('span', { class: 'row-date' }, dateText(e.at))),
          h('span', { class: 'tag' }, (blueprintOf(e.examId) || D.blueprint).title + ' ' + ko(e.mode === 'full' ? 'topik.full' : 'topik.mini')),
        ),
      ),
    ),
  );
}

export function topikHome() {
  const plan = examPlan('topik1');
  const plan2 = examPlan('topik2');
  const pool = byType([...D.bank, ...D.bank2]);
  const st = store.get();
  const activeId = st.active ? st.active.examId || 'topik1' : null;
  const mockCard = (p, desc) =>
    h(
      'section',
      { class: 'mock-card' },
      h('div', { class: 'mock-top' }, h('h2', null, p.blueprint.title + ' ', ko('topik.mock'))),
      h(
        'ul',
        { class: 'mock-modes' },
        p.modes.map((m) => h('li', null, h('span', { class: 'tag seal' }, ko('topik.' + m.mode)), h('span', { class: 'mock-info' }, ko('topik.info', { n: m.count, m: m.minutes })))),
      ),
      h('p', { class: 'desc' }, bi(desc)),
      p.readingOnly ? h('p', { class: 'note' }, bi('topik.readingOnly')) : null,
      h('a', { class: 'btn primary big', href: activeId ? '#/exam' : examHref(p.examId) }, bi(activeId === p.examId ? 'home.resume' : 'topik.start')),
      h('a', { class: 'btn', href: '#/paper/' + (p.examId === 'topik2' ? 2 : 1) }, bi('paper.title')),
    );
  const typeRows = (groups) =>
    groups
      .filter((g, i) => groups.findIndex((x) => x.type === g.type) === i)
      .map((g) => {
      const info = typeInfo(g.type);
      const n = (pool[g.type] || []).reduce((s, u) => s + u.questions.length, 0);
      const body = [
        h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, info.name.ko), trEl(info.name, 'bi-sub'))),
        n ? h('span', { class: 'row-meta' }, ko('topik.count', { n })) : h('span', { class: 'tag' }, ko('soon')),
      ];
      return h('li', null, n ? h('a', { class: 'row', href: '#/topik/practice/' + g.type }, body) : h('div', { class: 'row soon' }, body));
    });

  const el = h(
    'div',
    { class: 'page topik' },
    pageHead(bi('topik.title')),
    ttsBanner(),
    mockCard(plan, 'topik.mock.d'),
    mockCard(plan2, 'topik2.mock.d'),
    h(
      'section',
      null,
      h('h2', null, bi('topik.practice')),
      h('p', { class: 'desc' }, bi('topik.practice.d')),
      D.blueprint.sections.map((sec) => h('div', { class: 'type-group' }, h('h3', null, bi('topik.' + sec.id)), h('ul', { class: 'rows' }, typeRows(sec.groups)))),
    ),
    h(
      'section',
      null,
      h('h2', null, bi('topik.reading2')),
      h('p', { class: 'desc' }, bi('topik.reading2.d')),
      h('ul', { class: 'rows' }, typeRows(D.blueprint.topik2.groups)),
    ),
    h(
      'section',
      null,
      h('h2', null, bi('topik.listening2')),
      h('p', { class: 'desc' }, bi('topik.listening2.d')),
      h('ul', { class: 'rows' }, typeRows(D.blueprint.topik2listening.groups)),
    ),
    h('section', null, h('h2', null, bi('topik.writing2')), h('p', { class: 'desc' }, bi('topik.writing2.d')), h('ul', { class: 'rows' }, writeRows())),
    h('section', null, h('h2', null, bi('topik.history')), historyList(3)),
    h(
      'section',
      null,
      h('h2', null, bi('topik.official')),
      h('p', { class: 'desc' }, bi('topik.official.d')),
      h('a', { class: 'btn', href: D.blueprint.officialUrl, target: '_blank', rel: 'noopener noreferrer' }, new URL(D.blueprint.officialUrl).hostname.replace(/^www\./, '')),
    ),
  );
  return { el, nav: 'topik' };
}

// 유형별 연습: 한 묶음씩 풀고 바로 정답과 해설을 본다.
export function practiceView(type) {
  const pool = shuffle([...D.bank, ...D.bank2].filter((u) => u.type === type));
  if (!pool.length) return topikHome();
  const info = typeInfo(type);
  let idx = 0;
  let answers = {};
  let keyHandler = null;
  const body = h('div', { class: 'practice-body' });

  function draw() {
    const unit = pool[idx % pool.length];
    const allDone = unit.questions.every((q, qi) => answers[qi] != null);
    clear(body);
    add(body,
      h('p', { class: 'count' }, `${(idx % pool.length) + 1} / ${pool.length}`),
      isListening(unit) ? listenEl(unit) : null,
      passageEl(unit),
      unit.questions.map((q, qi) =>
        h(
          'div',
          { class: 'q' },
          questionHead(unit, qi, { no: unit.questions.length > 1 ? qi + 1 : null }),
          optionsEl(q, {
            pics: picsOf(unit),
            chosen: answers[qi],
            reveal: answers[qi] != null,
            onChoose: (n) => {
              answers[qi] = n;
              recordAnswer(unit, qi, n, 'practice');
              draw();
            },
          }),
          answers[qi] != null ? explainEl(unit, q, { chosen: answers[qi] }) : null,
        ),
      ),
      allDone ? h('button', { class: 'btn primary big', type: 'button', onclick: next }, bi('practice.next')) : null,
    );
    keyHandler = (e) => {
      const open = unit.questions.findIndex((q, qi) => answers[qi] == null);
      const n = Number(e.key);
      if (open >= 0 && n >= 1 && n <= 4) {
        answers[open] = n;
        recordAnswer(unit, open, n, 'practice');
        draw();
        e.preventDefault();
      } else if (open < 0 && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        next();
        e.preventDefault();
      }
    };
  }
  function next() {
    tts.stop();
    idx++;
    answers = {};
    draw();
    window.scrollTo(0, 0);
  }
  draw();
  const el = h(
    'div',
    { class: 'page practice' },
    pageHead(h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, info.name.ko), h('span', { class: 'bi-sub' }, pick(info.name))), '#/topik'),
    body,
  );
  return { el, nav: 'topik', onKey: (e) => keyHandler && keyHandler(e), cleanup: () => tts.stop() };
}
