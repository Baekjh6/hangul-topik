// 한글 기초: 글자를 눌러 소리를 듣고, "듣고 고르기"로 확인한다(마이크는 쓰지 않는다).
// 걸음은 두 가지다.
//  - 글자 걸음: items가 {ch, say, rom}. 소리를 듣고 맞는 글자(또는 낱말)를 고른다.
//  - 문장 걸음(kind: 'phrases'): items가 여섯 언어 문장. 소리를 듣고 맞는 뜻을 고른다.
import { h, add, clear, icon } from '../ui.js';
import { bi, ko, pick, getLang } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D } from '../data.js';
import { pageHead, trEl, sayBtn, pairBlock } from '../components.js';
import { shuffle } from '../exam.js';
import { ttsBanner } from './home.js';

const MARK = ['①', '②', '③', '④'];

export function hangulList() {
  const prog = store.get().progress;
  const el = h(
    'div',
    { class: 'page' },
    pageHead(bi('hangul.title'), '#/learn'),
    ttsBanner(),
    h(
      'ol',
      { class: 'steps' },
      D.hangul.steps.map((s, i) => {
        const done = prog[s.id];
        // 목록의 작은 칸에는 한 글자짜리만 보여 준다(낱말과 문장은 칸에 들어가지 않는다).
        const cells = (s.items || []).filter((it) => it.ch && it.ch.length === 1).slice(0, 4);
        const body = [
          h('span', { class: 'step-no' }, i + 1),
          h('span', { class: 'step-cells', 'aria-hidden': 'true' }, cells.map((it) => h('span', { class: 'cell sm' }, it.ch))),
          h('span', { class: 'step-text' }, h('span', { class: 'step-title' }, s.title.ko), trEl(s.title)),
          s.soon ? h('span', { class: 'tag' }, ko('soon')) : done ? h('span', { class: 'tag ok' }, icon('check'), done.score != null ? `${done.score}/${done.total}` : '') : null,
        ];
        return h('li', null, s.soon ? h('div', { class: 'step soon' }, body) : h('a', { class: 'step', href: '#/hangul/' + s.id }, body));
      }),
    ),
  );
  return { el, nav: 'learn' };
}

export function hangulStep(id) {
  const step = D.hangul.steps.find((s) => s.id === id);
  if (!step || step.soon) return hangulList();
  const phrases = step.kind === 'phrases';
  const keyOf = (it) => (phrases ? it.ko : it.ch);
  // 글자와 낱말은 천천히(길게), 문장은 보통 빠르기로 읽는다.
  const speakItem = (it) => (phrases ? tts.speak(it.ko) : tts.speak(it.say, { slow: true }));
  // 낱말이 들어 있는 글자 걸음(이어 읽기)은 칸을 넓게 쓴다.
  const words = !phrases && step.items.some((it) => it.ch.length > 1);
  const body = h('div', { class: 'hangul-body' });
  let mode = 'learn';
  let keyHandler = null;

  const tabs = h(
    'div',
    { class: 'seg', role: 'tablist' },
    ['learn', 'quiz'].map((m) =>
      h('button', { type: 'button', class: 'seg-btn', dataset: { m }, onclick: () => show(m) }, bi('hangul.' + m)),
    ),
  );

  function show(m) {
    mode = m;
    tts.stop();
    tabs.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
    keyHandler = null;
    clear(body);
    if (m === 'learn') learn();
    else quiz();
  }

  function learn() {
    const desc = step.desc ? h('p', { class: 'desc' }, h('span', null, step.desc.ko), trEl(step.desc)) : null;
    const toQuiz = h('button', { class: 'btn primary big', type: 'button', onclick: () => show('quiz') }, bi('hangul.quiz'));
    if (phrases) {
      add(body, desc, h('div', { class: 'word-list' }, step.items.map((it) => pairBlock(it, { cls: 'phrase' }))), toQuiz);
      return;
    }
    add(body,
      h('p', { class: 'lead' }, bi('hangul.tap')),
      desc,
      h(
        'div',
        { class: 'letters' + (words ? ' words' : '') },
        step.items.map((it) =>
          h(
            'button',
            { type: 'button', class: 'letter' + (it.ch.length > 1 ? ' wide' : ''), onclick: () => speakItem(it) },
            h('span', { class: 'cell big' }, it.ch),
            h('span', { class: 'letter-rom' }, '[' + it.rom + ']'),
          ),
        ),
      ),
      step.words && step.words.length
        ? h(
            'div',
            { class: 'word-list' },
            step.words.map((w) =>
              h('div', { class: 'word-row' }, h('span', { class: 'word-ko' }, w.ko), sayBtn(w.ko), trEl(w)),
            ),
          )
        : null,
      toQuiz,
    );
  }

  function quiz() {
    const total = Math.min(10, Math.max(5, step.items.length));
    let round = 0;
    let score = 0;
    let target = null;
    let options = [];
    let answered = false;
    let queue = [];
    let silent = false; // 소리를 낼 수 없는 화면인지(물음을 그릴 때마다 다시 본다)

    const nextTarget = () => {
      if (!queue.length) queue = shuffle(step.items);
      return queue.pop();
    };
    const say = () => speakItem(target);

    function ask() {
      answered = false;
      target = nextTarget();
      const others = shuffle(step.items.filter((x) => keyOf(x) !== keyOf(target))).slice(0, 3);
      options = shuffle([target, ...others]);
      draw();
      setTimeout(say, 250);
    }

    function choose(it, btnEl) {
      if (answered) return;
      answered = true;
      const ok = keyOf(it) === keyOf(target);
      if (ok) score++;
      body.querySelectorAll('.pick').forEach((b) => {
        b.disabled = true;
        if (b.dataset.key === keyOf(target)) b.classList.add('right');
      });
      if (!ok && btnEl) btnEl.classList.add('wrong');
      const more = round + 1 < total;
      const nextBtn = h('button', { class: 'btn primary big', type: 'button', onclick: next }, bi(more ? 'quiz.next' : 'quiz.done'));
      add(
        body,
        h('p', { class: 'verdict ' + (ok ? 'ok' : 'no') }, icon(ok ? 'check' : 'x'), bi(ok ? 'right' : 'wrongmsg')),
        // 문장 걸음에서는 답을 고른 뒤에 한국어 문장을 보여 준다.
        phrases ? pairBlock(target, { cls: 'phrase' }) : null,
        nextBtn,
      );
      nextBtn.focus();
    }

    function next() {
      round++;
      if (round >= total) finish();
      else ask();
    }

    function optionEl(it, i) {
      // 문장 걸음의 보기: 한글 문장을 크게, 번역은 그 아래 작게 보여 준다(화면의 중심은 한글).
      // 소리를 낼 수 없는 화면에서는 뜻을 보고 한글 문장을 고르게 하므로 보기에 번역을 붙이지 않는다.
      const b = phrases
        ? h(
            'button',
            { type: 'button', class: 'opt pick', dataset: { key: keyOf(it) } },
            h('span', { class: 'opt-mark' }, MARK[i]),
            h('span', { class: 'opt-text' }, h('span', { class: 'opt-ko' }, it.ko), silent ? null : trEl(it, 'opt-tr')),
          )
        : h('button', { type: 'button', class: 'letter pick' + (it.ch.length > 1 ? ' wide' : ''), dataset: { key: keyOf(it) } }, h('span', { class: 'cell big' }, it.ch));
      b.addEventListener('click', () => choose(it, b));
      return b;
    }

    function draw() {
      clear(body);
      // 소리를 낼 수 없는 화면에서는 듣는 대신 글로 보여 준다(글자 걸음은 읽는 법, 문장 걸음은 그 문장의 뜻).
      silent = tts.status() === 'none';
      const cue = phrases ? pick(target) : '[' + target.rom + ']';
      add(body,
        h('p', { class: 'lead' }, bi(phrases ? (silent ? 'hangul.quiz.inst.silent' : 'hangul.quiz.inst.phrase') : 'hangul.quiz.inst')),
        h('p', { class: 'count' }, `${round + 1} / ${total}`),
        silent
          ? h('p', { class: 'cue', lang: phrases ? getLang() : null }, cue)
          : h('button', { class: 'btn listen-btn big', type: 'button', onclick: say }, icon('sound'), bi('hangul.again')),
        h('div', { class: phrases ? 'opts' : 'letters quiz' + (words ? ' words' : '') }, options.map(optionEl)),
      );
    }

    function finish() {
      const prev = store.get().progress[step.id];
      const best = prev && prev.score > score ? prev.score : score;
      store.setProgress(step.id, { score: best, total });
      clear(body);
      add(body,
        h('div', { class: 'score-card' }, h('b', null, `${score} / ${total}`), bi('quiz.score', { n: total, c: score })),
        h('button', { class: 'btn primary big', type: 'button', onclick: () => show('quiz') }, bi('quiz.retry')),
        h('a', { class: 'btn big', href: '#/hangul' }, bi('hangul.title')),
      );
      keyHandler = null;
    }

    keyHandler = (e) => {
      if (answered) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) {
        const b = body.querySelectorAll('.pick')[n - 1];
        choose(options[n - 1], b);
        e.preventDefault();
      }
    };
    ask();
  }

  const el = h('div', { class: 'page' }, pageHead(h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, step.title.ko), h('span', { class: 'bi-sub' }, pick(step.title))), '#/hangul'), tabs, body);
  show(mode);
  return { el, nav: 'learn', onKey: (e) => keyHandler && keyHandler(e), cleanup: () => tts.stop() };
}
