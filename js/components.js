// 여러 화면에서 같이 쓰는 부품: 한글+번역 줄, 듣기 버튼, 문제 보기, 해설.
import { chartEl, miniChartEl } from './chart.js';
import { h, icon, toast } from './ui.js';
import { pick, getLang, ko, sub, bi } from './i18n.js';
import { fill, fillParts } from './personalize.js';
import * as store from './store.js';
import * as tts from './tts.js';
import { typeInfo, isListening } from './data.js';

const profile = () => store.get().profile;

// 이름이 들어간 한국어 문장 (넣은 이름은 형광펜 표시)
export function koNodes(text) {
  return fillParts(text || '', profile(), 'ko').map((p) => (p.hl ? h('mark', { class: 'hl' }, p.text) : p.text));
}
export function koPlain(text) {
  return fill(text || '', profile(), 'ko');
}
// 번역 문장 (설명 언어)
export function trPlain(T) {
  return fill(pick(T), profile(), getLang());
}
export function trEl(T, cls = '') {
  const text = typeof T === 'string' ? T : trPlain(T);
  return text ? h('span', { class: 'tr ' + cls, lang: getLang() }, text) : null;
}

// 소리를 낼 수 없을 때 쓰는 문구: 읽어 주는 기능이 없는 화면인지, 한국어 음성이 없는 기기인지에 따라 다르다.
export function ttsNoneKey() {
  return tts.why() === 'api' ? 'tts.inapp.title' : 'tts.none.title';
}

export function sayBtn(text, s = 'N', label) {
  return h(
    'button',
    {
      class: 'say',
      type: 'button',
      'aria-label': '듣기',
      onclick: (e) => {
        e.stopPropagation();
        if (!tts.speak(koPlain(text), { s })) toast(ko(ttsNoneKey()), sub(ttsNoneKey()));
      },
    },
    icon('sound'),
    label ? h('span', null, label) : null,
  );
}

// 한글 한 줄 + 듣기 + 번역
export function pairBlock(T, { s = 'N', cls = '' } = {}) {
  return h(
    'div',
    { class: 'pair ' + cls },
    h('div', { class: 'pair-ko' }, h('span', { class: 'pair-text' }, koNodes(T.ko)), sayBtn(T.ko, s)),
    trEl(T),
  );
}

export function backLink(href, key = 'back') {
  return h('a', { class: 'back', href }, icon('back'), h('span', null, ko(key)));
}

export function pageHead(titleNode, backHref, extra) {
  return h(
    'header',
    { class: 'page-head' },
    backHref ? backLink(backHref) : null,
    h('h1', null, titleNode),
    extra || null,
  );
}

// 원고지 칸에 글자를 한 자씩 넣는다.
export function gridWord(text, cls = '') {
  return h(
    'div',
    { class: 'gridword ' + cls, 'aria-label': text },
    [...text].map((ch) => h('span', { class: 'cell' }, ch === ' ' ? '' : ch)),
  );
}

// ---------- 문제 ----------
const MARK = ['①', '②', '③', '④'];

export function passageEl(unit) {
  if (!unit.passage) return null;
  // 빈칸 괄호는 줄 끝에서 갈라지지 않게 하고, _밑줄_ : 실제 시험의 "밑줄 친 부분"
  const parts = unit.passage.replace(/\(( +|\s[㉠-㉣]\s)\)/g, (m) => m.replace(/ /g, '\u00a0')).split(/_([^_]+)_/);
  const el = h('div', { class: 'passage' + (unit.box ? ' box' : '') + (['H7', 'H8'].includes(unit.type) ? ' poster' : '') }, parts.map((t, i) => (i % 2 ? h('u', null, t) : t)));
  // 도표 문제: 글 아래에 그래프를 그린다.
  return unit.chart ? h('div', { class: 'passage-chart' }, el, chartEl(unit.chart)) : el;
}

const WHO = { M: '남자', F: '여자', N: '안내' };
// 같은 사람이 이어서 말하면(안내, 강연) 첫 줄에만 누가 말하는지 쓴다.
const scriptLines = (unit) =>
  unit.script.map((l, i, all) => {
    const same = i > 0 && all[i - 1].s === l.s;
    return h('p', { class: 'script-line' + (same ? ' same' : '') }, same ? null : h('b', null, WHO[l.s] || ''), ' ', l.t);
  });
export function scriptEl(unit) {
  if (!isListening(unit)) return null;
  return h(
    'div',
    { class: 'script' },
    h('p', { class: 'script-title' }, bi('result.script')),
    scriptLines(unit),
  );
}

// 듣기 조절: limit 번까지만 들을 수 있다(연습은 제한 없음).
export function listenEl(unit, { limit = Infinity, used = 0, onPlay } = {}) {
  if (tts.status() === 'none') {
    return h(
      'div',
      { class: 'listen none' },
      h('p', { class: 'note' }, bi(ttsNoneKey())),
      h('div', { class: 'script' }, scriptLines(unit)),
    );
  }
  let count = used;
  let playing = false;
  // 이 대본에서 실제로 말하는 사람만 보여 준다(안내 방송은 "안내" 하나).
  const dots = ['M', 'F', 'N'].filter((s) => unit.script.some((l) => l.s === s)).map((s) => h('span', { class: 'who-dot', dataset: { s } }, WHO[s]));
  const left = h('span', { class: 'listen-left' });
  const btn = h('button', { class: 'btn listen-btn', type: 'button' }, icon('play'), h('span', null, ko('exam.play')));
  const paint = () => {
    btn.disabled = playing || count >= limit;
    left.textContent = limit === Infinity ? '' : ko('exam.playLeft', { n: Math.max(0, limit - count) });
  };
  const mark = (s) => dots.forEach((d) => d.classList.toggle('on', d.dataset.s === s));
  const play = () => {
    if (playing || count >= limit) return;
    playing = true;
    count++;
    if (onPlay) onPlay(count);
    paint();
    tts.speakScript(unit.script, {
      onLine: (l) => mark(l.s),
      onEnd: () => {
        playing = false;
        mark(null);
        paint();
      },
    });
  };
  btn.addEventListener('click', play);
  paint();
  const el = h('div', { class: 'listen' }, btn, h('div', { class: 'who' }, dots), left);
  el.play = play;
  return el;
}

// 그림 보기 하나: 그림 주소면 그림, 자료면 작은 그래프
export function picEl(p, label) {
  return typeof p === 'string' ? h('img', { src: p, alt: label, width: 640, height: 640, decoding: 'async' }) : miniChartEl(p, label);
}

// pics: 그림 보기의 그림 주소 네 개(그림 유형). 그때 보기 글은 그림 설명이라 정답을 본 뒤에만 그림 아래에 보인다
// (풀기 전에 보이면 듣지 않고 글로 풀 수 있다).
export function optionsEl(q, { chosen, reveal, onChoose, pics }) {
  return h(
    'div',
    { class: 'opts' + (pics ? ' pics' : ''), role: 'group' },
    q.options.map((text, i) => {
      const n = i + 1;
      let cls = 'opt' + (pics ? ' pic' : '');
      if (chosen === n) cls += ' chosen';
      if (reveal) {
        if (n === q.answer) cls += ' right';
        else if (chosen === n) cls += ' wrong';
      }
      return h(
        'button',
        { type: 'button', class: cls, disabled: reveal ? true : null, 'aria-pressed': chosen === n ? 'true' : 'false', onclick: () => onChoose && onChoose(n) },
        h('span', { class: 'opt-mark' }, MARK[i]),
        pics ? picEl(pics[i], reveal ? text : `그림 ${MARK[i]}`) : null,
        !pics || reveal ? h('span', { class: 'opt-text' }, text) : null,
      );
    }),
  );
}

export function wordChip(w) {
  const has = () => !!store.get().words[w.ko];
  const btn = h('button', { type: 'button', class: 'chip-add' + (has() ? ' on' : ''), 'aria-label': ko('word.add') }, icon('star'));
  btn.addEventListener('click', () => {
    if (store.addWord(w, 'star')) toast(ko('word.added'), sub('word.added'));
    btn.classList.add('on');
  });
  return h(
    'div',
    { class: 'chip' },
    h('span', { class: 'chip-ko' }, w.ko),
    sayBtn(w.ko),
    trEl(w, 'chip-tr'),
    btn,
  );
}

// 단어 카드: 큰 한글, 듣기, 단어장 별표, 그 아래 번역(예문이 있으면 예문도). 단원의 단어와 낱말 묶음이 같이 쓴다.
export function wordCard(w) {
  const star = h('button', { type: 'button', class: 'chip-add' + (store.get().words[w.ko] ? ' on' : ''), 'aria-label': ko('word.add') }, icon('star'));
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
}

export function explainEl(unit, q, { chosen } = {}) {
  const ok = chosen === q.answer;
  return h(
    'div',
    { class: 'explain ' + (chosen == null ? '' : ok ? 'ok' : 'no') },
    chosen == null ? null : h('p', { class: 'verdict' }, icon(ok ? 'check' : 'x'), bi(ok ? 'right' : 'wrongmsg')),
    h('p', { class: 'answer-line' }, ko('result.answer') + ' ' + MARK[q.answer - 1] + ' ' + q.options[q.answer - 1]),
    h('p', { class: 'exp-ko' }, q.exp.ko),
    trEl(q.exp, 'exp-tr'),
    scriptEl(unit),
    unit.vocab && unit.vocab.length ? h('div', { class: 'chips' }, unit.vocab.map(wordChip)) : null,
  );
}

// 문제 머리: 번호, 지시문, 배점
export function questionHead(unit, qi, { no, pts, exam } = {}) {
  const q = unit.questions[qi];
  const info = typeInfo(unit.type);
  const lines = (q.q || info.inst.ko).split('\n');
  return h(
    'div',
    { class: 'q-head' },
    no != null ? h('span', { class: 'q-no' }, no + '.') : null,
    h(
      'div',
      { class: 'q-inst' },
      lines.map((l, i) => h('p', { class: i === 0 ? 'q-inst-ko' : 'q-inst-more' }, l)),
      !exam && !q.q ? trEl(info.name, 'q-inst-tr') : null,
    ),
    pts ? h('span', { class: 'q-pts' }, pts + '점') : null,
  );
}

// 답을 틀렸을 때와 맞혔을 때의 기록
export function recordAnswer(unit, qi, chosen, src) {
  const q = unit.questions[qi];
  const qid = `${unit.id}#${qi}`;
  if (chosen === q.answer) {
    store.solveWrong(qid);
    return { ok: true, added: 0 };
  }
  const added = store.markWrong(qid, { unitId: unit.id, qi, src, chosen, vocab: unit.vocab || [] });
  return { ok: false, added };
}
