// 회화 연습: 학습자 이름과 대화 상대 이름이 그대로 들어간 대화.
import { h, icon, clear, add } from '../ui.js';
import { bi, ko, sub, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D } from '../data.js';
import { pageHead, trEl, pairBlock, koNodes, koPlain, wordChip } from '../components.js';
import { values } from '../personalize.js';
import { ttsBanner } from './home.js';

// 주제 묶음. topic이 없는 회화는 '생활'이다. 묶음마다 탭 하나.
const ORDER = ['daily', 'travel'];
const LEAD = { daily: 'home.talk.d', travel: 'talk.topic.travel.d' };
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
  const tabs =
    all.length > 1
      ? h(
          'div',
          { class: 'seg', role: 'tablist' },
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
    const key = LEAD[t] || LEAD.daily;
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
  }

  show(current);
  const el = h('div', { class: 'page' }, pageHead(bi('talk.title')), ttsBanner(), tabs, lead, rows);
  return { el, nav: 'talk' };
}

export function talkView(id) {
  const d = D.dialogues.find((x) => x.id === id);
  if (!d) return talkList();
  current = topicOf(d);
  const st = store.get();
  const names = values(st.profile, 'ko');
  const who = (l) => (l.s === 'learner' ? names.learner : l.s === 'partner' ? names.partner : l.name ? l.name.ko : '');
  const bubbles = d.lines.map((l) =>
    h('div', { class: 'bubble ' + (l.s === 'learner' ? 'me' : 'them') }, h('span', { class: 'bubble-name' }, who(l)), pairBlock(l.t, { s: l.s })),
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
