// 학습: 단계 고르기 → 단원 → 단어·문법·회화·확인 문제.
import { h, icon, toast } from '../ui.js';
import { bi, ko, sub, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D, findLessonUnit } from '../data.js';
import { pageHead, trEl, pairBlock, sayBtn, koNodes, koPlain, questionHead, passageEl, optionsEl, explainEl, recordAnswer } from '../components.js';
import { values } from '../personalize.js';
import { ttsBanner } from './home.js';

const titleBi = (T) => h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, T.ko), h('span', { class: 'bi-sub' }, pick(T)));

export function learnHub() {
  const prog = store.get().progress;
  const hangulDone = D.hangul.steps.filter((s) => prog[s.id]).length;
  const hangulAll = D.hangul.steps.filter((s) => !s.soon).length;
  const row = (href, title, meta, soon) => {
    const body = [h('span', { class: 'row-text' }, title), meta ? h('span', { class: 'row-meta' }, meta) : null, soon ? h('span', { class: 'tag' }, ko('soon')) : null];
    return h('li', null, h('a', { class: 'row' + (soon ? ' soon' : ''), href }, body));
  };
  const el = h(
    'div',
    { class: 'page' },
    pageHead(bi('learn.title')),
    h(
      'ul',
      { class: 'rows' },
      row('#/hangul', bi('home.hangul'), `${hangulDone}/${hangulAll}`),
      D.levels.map((lv) => {
        const units = D.lessons[lv.id] ? D.lessons[lv.id].units : [];
        const done = units.filter((u) => prog[u.id]).length;
        return row('#/level/' + lv.id, titleBi(lv.title), units.length ? `${done}/${units.length}` : null, !units.length);
      }),
      row('#/talk', bi('home.talk'), null),
    ),
  );
  return { el, nav: 'learn' };
}

export function levelView(id) {
  const lv = D.levels.find((l) => l.id === id) || D.levels[0];
  const siblings = D.levels.filter((l) => l.group === lv.group);
  const units = D.lessons[lv.id] ? D.lessons[lv.id].units : [];
  const prog = store.get().progress;
  const planned = (lv.topics || []).slice(units.length);
  const el = h(
    'div',
    { class: 'page' },
    pageHead(titleBi(lv.title), '#/learn'),
    siblings.length > 1
      ? h('div', { class: 'seg' }, siblings.map((s) => h('a', { class: 'seg-btn' + (s.id === lv.id ? ' on' : ''), href: '#/level/' + s.id }, s.title.ko)))
      : null,
    lv.note ? h('p', { class: 'desc' }, h('span', null, lv.note.ko), trEl(lv.note)) : null,
    units.length
      ? h(
          'ol',
          { class: 'steps' },
          units.map((u, i) => {
            const done = prog[u.id];
            return h(
              'li',
              null,
              h(
                'a',
                { class: 'step', href: '#/unit/' + u.id },
                h('span', { class: 'step-no' }, i + 1),
                h('span', { class: 'step-text' }, h('span', { class: 'step-title' }, u.title.ko), trEl(u.title)),
                done ? h('span', { class: 'tag ok' }, icon('check'), done.score != null ? `${done.score}/${done.total}` : '') : null,
              ),
            );
          }),
        )
      : null,
    planned.length
      ? h(
          'section',
          { class: 'planned' },
          h('h2', null, bi('level.planned'), h('span', { class: 'tag' }, ko('soon'))),
          h('ol', { class: 'planned-list', start: units.length + 1 }, planned.map((t) => h('li', null, t))),
        )
      : null,
  );
  return { el, nav: 'learn' };
}

export function unitView(id) {
  const found = findLessonUnit(id);
  if (!found) return learnHub();
  const { levelId, unit } = found;
  const st = store.get();
  const names = values(st.profile, 'ko');
  const speakerName = (line) => (line.s === 'learner' ? names.learner : line.s === 'partner' ? names.partner : line.name ? line.name.ko : '');

  // 단어
  const vocab = h(
    'section',
    { class: 'unit-sec' },
    h('h2', null, bi('unit.vocab')),
    h(
      'div',
      { class: 'vocab' },
      unit.vocab.map((w) => {
        const star = h('button', { type: 'button', class: 'chip-add' + (st.words[w.ko] ? ' on' : ''), 'aria-label': ko('word.add') }, icon('star'));
        star.addEventListener('click', () => {
          if (store.addWord(w, 'star')) toast(ko('word.added'), sub('word.added'));
          star.classList.add('on');
        });
        return h(
          'div',
          { class: 'vocab-card' },
          h('div', { class: 'vocab-top' }, h('span', { class: 'vocab-ko' }, w.ko), sayBtn(w.ko), star),
          trEl(w, 'vocab-tr'),
          w.ex ? h('div', { class: 'vocab-ex' }, h('span', { class: 'ex-ko' }, h('span', null, koNodes(w.ex.ko)), sayBtn(w.ex.ko)), trEl(w.ex)) : null,
        );
      }),
    ),
  );

  // 문법
  const grammar = h(
    'section',
    { class: 'unit-sec' },
    h('h2', null, bi('unit.grammar')),
    unit.grammar.map((g) =>
      h(
        'div',
        { class: 'grammar' },
        h('p', { class: 'pattern' }, g.pattern),
        h('p', { class: 'desc' }, h('span', null, g.desc.ko), trEl(g.desc)),
        h('div', { class: 'examples' }, g.examples.map((ex) => pairBlock(ex))),
      ),
    ),
  );

  // 회화
  const lines = unit.dialogue.lines;
  const dialogue = h(
    'section',
    { class: 'unit-sec' },
    h('h2', null, bi('unit.dialogue')),
    h('p', { class: 'desc' }, h('span', null, koNodes(unit.dialogue.situation.ko)), trEl(unit.dialogue.situation)),
    h(
      'button',
      {
        class: 'btn',
        type: 'button',
        onclick: () => tts.speakScript(lines.map((l) => ({ s: l.s, t: koPlain(l.t.ko) }))),
      },
      icon('play'),
      bi('talk.playAll'),
    ),
    h(
      'div',
      { class: 'chat' },
      lines.map((l) =>
        h('div', { class: 'bubble ' + (l.s === 'learner' ? 'me' : 'them') }, h('span', { class: 'bubble-name' }, speakerName(l)), pairBlock(l.t, { s: l.s })),
      ),
    ),
  );

  // 확인 문제
  const answers = {};
  const quizBox = h('div', { class: 'quiz' });
  function drawQuiz() {
    quizBox.replaceChildren(
      ...unit.quiz.map((qu, i) => {
        const q = qu.questions[0];
        const chosen = answers[qu.id];
        return h(
          'div',
          { class: 'q' },
          questionHead(qu, 0, { no: i + 1 }),
          passageEl(qu),
          optionsEl(q, {
            chosen,
            reveal: chosen != null,
            onChoose: (n) => {
              answers[qu.id] = n;
              recordAnswer(qu, 0, n, 'lesson');
              const all = unit.quiz.every((x) => answers[x.id] != null);
              if (all) {
                const score = unit.quiz.filter((x) => answers[x.id] === x.questions[0].answer).length;
                store.setProgress(unit.id, { score, total: unit.quiz.length });
              }
              drawQuiz();
            },
          }),
          chosen != null ? explainEl(qu, q, { chosen }) : null,
        );
      }),
    );
    const done = unit.quiz.every((x) => answers[x.id] != null);
    if (done) {
      const score = unit.quiz.filter((x) => answers[x.id] === x.questions[0].answer).length;
      quizBox.append(h('div', { class: 'score-card' }, h('b', null, `${score} / ${unit.quiz.length}`), bi('quiz.score', { n: unit.quiz.length, c: score })));
    }
  }
  drawQuiz();
  const quiz = h('section', { class: 'unit-sec' }, h('h2', null, bi('unit.quiz')), quizBox);

  // 이전 단원, 다음 단원으로 가기
  const all = D.lessons[levelId].units;
  const at = all.indexOf(unit);
  const step = (u, key, cls) =>
    u
      ? h('a', { class: 'btn ' + cls, href: '#/unit/' + u.id }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, ko(key)), h('span', { class: 'bi-sub' }, u.title.ko)))
      : null;
  const pager = h('div', { class: 'btn-row unit-pager' }, step(all[at - 1], 'unit.prev', ''), step(all[at + 1], 'unit.next', 'primary'));

  const el = h(
    'div',
    { class: 'page unit' },
    pageHead(titleBi(unit.title), '#/level/' + levelId),
    h('p', { class: 'goal' }, h('span', { class: 'goal-label' }, ko('unit.goal')), h('span', null, unit.goal.ko), trEl(unit.goal)),
    ttsBanner(),
    h('div', { class: 'unit-grid' }, h('div', null, vocab, grammar), h('div', null, dialogue, quiz)),
    pager,
  );
  return { el, nav: 'learn', cleanup: () => tts.stop() };
}
