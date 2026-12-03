// 회화 연습: 학습자 이름과 대화 상대 이름이 그대로 들어간 대화.
import { h, icon, clear, add } from '../ui.js';
import { bi, ko, sub, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D } from '../data.js';
import { pageHead, trEl, pairBlock, koNodes, koPlain, wordChip, wordCard } from '../components.js';
import { values } from '../personalize.js';
import { ttsBanner } from './home.js';

// 주제 묶음. topic이 없는 회화는 '생활'이다. 묶음마다 탭 하나.
// 탭의 한 줄 설명은 화면 글자 talk.topic.<묶음>.d (생활은 home.talk.d).
const ORDER = ['daily', 'travel', 'work', 'office', 'school'];
const leadKey = (t) => (t === 'daily' ? 'home.talk.d' : 'talk.topic.' + t + '.d');
const topicOf = (d) => d.topic || 'daily';
// 마지막으로 본 묶음. 회화를 읽고 목록으로 돌아오면 그 묶음이 다시 열린다.
let current = 'daily';

function topics() {
  const have = new Set(D.dialogues.map(topicOf));
  return [...ORDER.filter((t) => have.has(t)), ...[...have].filter((t) => !ORDER.includes(t))];
}

function ordered(topic) {
  const rel = store.get().profile.rel;
  const rank = (d) => (d.rel === rel ? 0 : d.rel === 'both' ? 1 : 2);
  return D.dialogues.filter((d) => topicOf(d) === topic).sort((a, b) => rank(a) - rank(b));
}

export function talkList() {
  const st = store.get();
  const names = values(st.profile, 'ko');
  const all = topics();
  if (!all.includes(current)) current = all[0];
  const lead = h('p', { class: 'lead' });
  const rows = h('ul', { class: 'rows' });
  const wordBox = h('section', { class: 'word-sets' });
  const tabs =
    all.length > 1
      ? h(
          'div',
          { class: all.length > 4 ? 'seg wrap' : 'seg', role: 'tablist' },
          all.map((t) => h('button', { type: 'button', class: 'seg-btn', role: 'tab', dataset: { t }, onclick: () => show(t) }, bi('talk.topic.' + t))),
        )
      : null;

  function show(t) {
    current = t;
    if (tabs)
      tabs.querySelectorAll('.seg-btn').forEach((b) => {
        const on = b.dataset.t === t;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    const key = leadKey(t);
    clear(lead);
    add(lead, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, ko(key, { partner: names.partner })), h('span', { class: 'bi-sub' }, sub(key, { partner: st.profile.partner }))));
    clear(rows);
    add(
      rows,
      ordered(t).map((d) =>
        h(
          'li',
          null,
          h(
            'a',
            { class: 'row', href: '#/talk/' + d.id },
            h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, koNodes(d.title.ko)), trEl(d.title, 'bi-sub'))),
            // 누구와 하는 회화인지는 생활 묶음에서만 갈린다.
            t === 'daily' ? h('span', { class: 'tag' + (d.rel === st.profile.rel ? ' on' : '') }, ko('talk.rel.' + d.rel)) : null,
            st.progress[d.id] ? h('span', { class: 'tag ok' }, icon('check')) : null,
          ),
        ),
      ),
    );
    // 그 묶음의 낱말 모음(일터의 보호구, 안전 표지 등). 없는 묶음에는 아무것도 그리지 않는다.
    const sets = D.wordsets.filter((w) => w.topic === t);
    clear(wordBox);
    wordBox.hidden = !sets.length;
    if (sets.length)
      add(
        wordBox,
        h('h2', null, bi('talk.words')),
        h(
          'ul',
          { class: 'rows' },
          sets.map((w) =>
            h(
              'li',
              null,
              h(
                'a',
                { class: 'row', href: '#/words/' + w.id },
                h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, w.title.ko), trEl(w.title, 'bi-sub'))),
                h('span', { class: 'row-meta' }, w.words.length + '개'),
                st.progress[w.id] ? h('span', { class: 'tag ok' }, icon('check')) : null,
              ),
            ),
          ),
        ),
      );
  }

  show(current);
  const el = h('div', { class: 'page' }, pageHead(bi('talk.title')), ttsBanner(), tabs, lead, rows, wordBox);
  return { el, nav: 'talk' };
}

// 낱말 모음 하나: 한글 낱말을 크게, 듣기와 단어장 별표, 그 아래 뜻.
export function wordSetView(id) {
  const ws = D.wordsets.find((x) => x.id === id);
  if (!ws) return talkList();
  current = ws.topic;
  const doneBtn = h(
    'button',
    {
      class: 'btn primary big',
      type: 'button',
      onclick: () => {
        store.setProgress(ws.id, {});
        location.hash = '#/talk';
      },
    },
    bi('words.done'),
  );
  const el = h(
    'div',
    { class: 'page talk' },
    pageHead(h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, ws.title.ko), h('span', { class: 'bi-sub' }, pick(ws.title))), '#/talk'),
    h('p', { class: 'desc' }, h('span', null, ko('words.hint')), trEl(sub('words.hint'))),
    ttsBanner(),
    h('div', { class: 'vocab' }, ws.words.map(wordCard)),
    doneBtn,
  );
  return { el, nav: 'talk', cleanup: () => tts.stop() };
}

export function talkView(id) {
  const d = D.dialogues.find((x) => x.id === id);
  if (!d) return talkList();
  current = topicOf(d);
  const st = store.get();
  const names = values(st.profile, 'ko');
  const who = (l) => (l.s === 'learner' ? names.learner : l.s === 'partner' ? names.partner : l.name ? l.name.ko : '');
  // 이름표가 붙은 사람(반장님, 직원)은 이름표의 뜻을 옆에 작게 붙인다.
  const whoTr = (l) => (l.s === 'other' && l.name ? trEl(l.name, 'bubble-name-tr') : null);
  const bubbles = d.lines.map((l) =>
    h('div', { class: 'bubble ' + (l.s === 'learner' ? 'me' : 'them') }, h('span', { class: 'bubble-name' }, who(l), whoTr(l)), pairBlock(l.t, { s: l.s })),
  );
  const playAll = () =>
    tts.speakScript(
      d.lines.map((l) => ({ s: l.s, t: koPlain(l.t.ko) })),
      {
        onLine: (l, i) => {
          bubbles.forEach((b, j) => b.classList.toggle('speaking', i === j));
          bubbles[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        },
        onEnd: () => bubbles.forEach((b) => b.classList.remove('speaking')),
      },
    );
  const doneBtn = h(
    'button',
    {
      class: 'btn primary big',
      type: 'button',
      onclick: () => {
        store.setProgress(d.id, {});
        location.hash = '#/talk';
      },
    },
    bi('talk.done'),
  );
  const el = h(
    'div',
    { class: 'page talk' },
    pageHead(h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, koNodes(d.title.ko)), h('span', { class: 'bi-sub' }, pick(d.title))), '#/talk'),
    h('p', { class: 'desc' }, h('span', null, koNodes(d.situation.ko)), trEl(d.situation)),
    ttsBanner(),
    h('button', { class: 'btn', type: 'button', onclick: playAll }, icon('play'), bi('talk.playAll')),
    h('div', { class: 'chat' }, bubbles),
    d.vocab && d.vocab.length ? h('div', { class: 'chips' }, d.vocab.map(wordChip)) : null,
    doneBtn,
  );
  return { el, nav: 'talk', cleanup: () => tts.stop() };
}
