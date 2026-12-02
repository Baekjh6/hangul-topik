// 한글 기초: 글자를 눌러 소리를 듣고, "소리 듣고 맞는 글자 고르기"로 확인한다(마이크는 쓰지 않는다).
import { h, add, clear, icon } from '../ui.js';
import { bi, ko, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D } from '../data.js';
import { pageHead, trEl, sayBtn } from '../components.js';
import { shuffle } from '../exam.js';
import { ttsBanner } from './home.js';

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
        const body = [
          h('span', { class: 'step-no' }, i + 1),
          h('span', { class: 'step-cells', 'aria-hidden': 'true' }, (s.items || []).slice(0, 4).map((it) => h('span', { class: 'cell sm' }, it.ch))),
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
    add(body,
      h('p', { class: 'lead' }, bi('hangul.tap')),
      step.desc ? h('p', { class: 'desc' }, h('span', null, step.desc.ko), trEl(step.desc)) : null,
      h(
        'div',
        { class: 'letters' },
        step.items.map((it) =>
          h(
            'button',
            { type: 'button', class: 'letter', onclick: () => tts.speak(it.say, { slow: true }) },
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
      h('button', { class: 'btn primary big', type: 'button', onclick: () => show('quiz') }, bi('hangul.quiz')),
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

    const nextTarget = () => {
      if (!queue.length) queue = shuffle(step.items);
      return queue.pop();
    };
    const say = () => tts.speak(target.say, { slow: true });

    function ask() {
      answered = false;
      target = nextTarget();
      const others = shuffle(step.items.filter((x) => x.ch !== target.ch)).slice(0, 3);
      options = shuffle([target, ...others]);
      draw();
      setTimeout(say, 250);
    }

    function choose(it, btnEl) {
      if (answered) return;
      answered = true;
      const ok = it.ch === target.ch;
      if (ok) score++;
      body.querySelectorAll('.letter').forEach((b) => {
        b.disabled = true;
        if (b.dataset.ch === target.ch) b.classList.add('right');
      });
      if (!ok && btnEl) btnEl.classList.add('wrong');
      const more = round + 1 < total;
      const nextBtn = h('button', { class: 'btn primary big', type: 'button', onclick: next }, bi(more ? 'quiz.next' : 'quiz.done'));
      add(body,h('p', { class: 'verdict ' + (ok ? 'ok' : 'no') }, icon(ok ? 'check' : 'x'), bi(ok ? 'right' : 'wrongmsg')), nextBtn);
      nextBtn.focus();
    }

    function next() {
      round++;
      if (round >= total) finish();
      else ask();
    }

    function draw() {
      clear(body);
      add(body,
        h('p', { class: 'lead' }, bi('hangul.quiz.inst')),
        h('p', { class: 'count' }, `${round + 1} / ${total}`),
        tts.status() === 'none'
          ? h('p', { class: 'cue' }, '[' + target.rom + ']')
          : h('button', { class: 'btn listen-btn big', type: 'button', onclick: say }, icon('sound'), bi('hangul.again')),
        h(
          'div',
          { class: 'letters quiz' },
          options.map((it) => {
            const b = h('button', { type: 'button', class: 'letter', dataset: { ch: it.ch } }, h('span', { class: 'cell big' }, it.ch));
            b.addEventListener('click', () => choose(it, b));
            return b;
          }),
        ),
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
      if (answered) {
        if (e.key === 'Enter' || e.key === ' ') return;
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) {
        const b = body.querySelectorAll('.letter')[n - 1];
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
