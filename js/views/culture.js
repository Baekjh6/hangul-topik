// 한국 문화 읽을거리: 짧은 글을 한 문장씩 읽고 듣는다. 글 아래에 단어, 생각해 보기, 확인 문제.
import { h, icon } from '../ui.js';
import { bi, ko, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D, getUnit, CULTURE_THEMES } from '../data.js';
import { pageHead, trEl, pairBlock, koPlain, wordCard, questionHead, optionsEl, explainEl, recordAnswer } from '../components.js';
import { ttsBanner } from './home.js';

const titleBi = (T) => h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, T.ko), h('span', { class: 'bi-sub' }, pick(T)));

// 주제 묶음과 그 안의 글. 묶음 순서는 data.js가 정해 둔다.
function groups() {
  return CULTURE_THEMES.map((t) => ({ theme: t, list: D.culture.filter((r) => r.theme === t) })).filter((g) => g.list.length);
}

export function cultureList() {
  const prog = store.get().progress;
  const el = h(
    'div',
    { class: 'page culture' },
    pageHead(bi('culture.title'), '#/learn'),
    h('p', { class: 'lead' }, bi('culture.lead')),
    groups().map((g) =>
      h(
        'section',
        { class: 'culture-group' },
        h('h2', null, bi('culture.theme.' + g.theme)),
        h(
          'ul',
          { class: 'rows' },
          g.list.map((r) => {
            const done = prog[r.id];
            return h(
              'li',
              null,
              h(
                'a',
                { class: 'row', href: '#/culture/' + r.id },
                h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, r.title.ko), trEl(r.title, 'bi-sub'))),
                done ? h('span', { class: 'tag ok' }, icon('check'), done.score != null ? `${done.score}/${done.total}` : '') : null,
              ),
            );
          }),
        ),
      ),
    ),
  );
  return { el, nav: 'learn' };
}

export function cultureView(id) {
  const r = D.culture.find((x) => x.id === id);
  if (!r) return cultureList();
  const unit = getUnit(r.id + '-q');

  // 글: 한 문장이 한 줄. 한글 문장이 크게, 번역은 그 아래 작게.
  const rows = r.lines.map((T) => h('li', { class: 'read-line' }, pairBlock(T)));
  const playAll = () =>
    tts.speakScript(
      r.lines.map((T) => ({ s: 'N', t: koPlain(T.ko) })),
      {
        onLine: (l, i) => {
          rows.forEach((el, j) => el.classList.toggle('speaking', i === j));
          rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        },
        onEnd: () => rows.forEach((el) => el.classList.remove('speaking')),
      },
    );
  const text = h(
    'section',
    { class: 'read-sec' },
    h('button', { class: 'btn', type: 'button', onclick: playAll }, icon('play'), bi('talk.playAll')),
    h('ol', { class: 'read-sheet' }, rows),
  );

  const words = h('section', { class: 'read-sec' }, h('h2', null, bi('unit.vocab')), h('div', { class: 'vocab' }, r.vocab.map(wordCard)));

  // 생각해 보기: 학습자의 나라나 경험을 묻는 한 문장. 답을 적는 칸은 없다(말로 해 보는 물음).
  const think = h('section', { class: 'read-sec' }, h('h2', null, bi('culture.ask')), pairBlock(r.ask, { cls: 'ask' }));

  // 확인 문제: 글을 읽고 푸는 물음 세 개. 틀린 물음은 오답노트로 간다.
  const answers = [];
  const quizBox = h('div', { class: 'quiz' });
  // 해설 아래에 단어를 또 늘어놓지 않는다(바로 위에 단어 카드가 있다).
  const shown = { ...unit, vocab: [] };
  const firstOpen = () => unit.questions.findIndex((q, i) => answers[i] == null);
  function choose(i, n) {
    if (answers[i] != null) return;
    answers[i] = n;
    recordAnswer(unit, i, n, 'culture');
    if (firstOpen() < 0) {
      const score = unit.questions.filter((q, k) => answers[k] === q.answer).length;
      store.setProgress(r.id, { score, total: unit.questions.length });
    }
    drawQuiz();
  }
  function drawQuiz() {
    quizBox.replaceChildren(
      ...unit.questions.map((q, i) => {
        const chosen = answers[i];
        return h(
          'div',
          { class: 'q' },
          questionHead(unit, i, { no: i + 1 }),
          optionsEl(q, { chosen, reveal: chosen != null, onChoose: (n) => choose(i, n) }),
          chosen != null ? explainEl(shown, q, { chosen }) : null,
        );
      }),
    );
    if (firstOpen() < 0) {
      const score = unit.questions.filter((q, k) => answers[k] === q.answer).length;
      quizBox.append(h('div', { class: 'score-card' }, h('b', null, `${score} / ${unit.questions.length}`), bi('quiz.score', { n: unit.questions.length, c: score })));
    }
  }
  drawQuiz();
  const quiz = h('section', { class: 'read-sec' }, h('h2', null, bi('unit.quiz')), quizBox);

  // 이전 글, 다음 글 (목록에 보이는 순서대로)
  const all = groups().flatMap((g) => g.list);
  const at = all.indexOf(r);
  const step = (x, key, cls) =>
    x ? h('a', { class: 'btn ' + cls, href: '#/culture/' + x.id }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, ko(key)), h('span', { class: 'bi-sub' }, x.title.ko))) : null;
  const pager = h('div', { class: 'btn-row unit-pager' }, step(all[at - 1], 'culture.prev', ''), step(all[at + 1], 'culture.next', 'primary'));

  const el = h(
    'div',
    { class: 'page culture' },
    pageHead(titleBi(r.title), '#/culture'),
    ttsBanner(),
    h('div', { class: 'read-grid' }, h('div', null, text, words), h('div', null, think, quiz)),
    pager,
  );
  // 숫자 키 1~4: 아직 풀지 않은 첫 물음의 답을 고른다.
  const onKey = (e) => {
    const n = Number(e.key);
    const i = firstOpen();
    if (i < 0 || !(n >= 1 && n <= 4)) return;
    choose(i, n);
    e.preventDefault();
    const box = quizBox.children[i];
    if (box) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  return { el, nav: 'learn', onKey, cleanup: () => tts.stop() };
}
