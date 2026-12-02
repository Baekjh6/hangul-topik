// 회화 연습: 학습자 이름과 대화 상대 이름이 그대로 들어간 대화.
import { h, icon } from '../ui.js';
import { bi, ko, sub, pick } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D } from '../data.js';
import { pageHead, trEl, pairBlock, koNodes, koPlain, wordChip } from '../components.js';
import { values } from '../personalize.js';
import { ttsBanner } from './home.js';

function ordered() {
  const rel = store.get().profile.rel;
  const rank = (d) => (d.rel === rel ? 0 : d.rel === 'both' ? 1 : 2);
  return D.dialogues.slice().sort((a, b) => rank(a) - rank(b));
}

export function talkList() {
  const st = store.get();
  const names = values(st.profile, 'ko');
  const el = h(
    'div',
    { class: 'page' },
    pageHead(bi('talk.title')),
    ttsBanner(),
    h('p', { class: 'lead' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, ko('home.talk.d', { partner: names.partner })), h('span', { class: 'bi-sub' }, sub('home.talk.d', { partner: st.profile.partner })))),
    h(
      'ul',
      { class: 'rows' },
      ordered().map((d) =>
        h(
          'li',
          null,
          h(
            'a',
            { class: 'row', href: '#/talk/' + d.id },
            h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, koNodes(d.title.ko)), trEl(d.title, 'bi-sub'))),
            h('span', { class: 'tag' + (d.rel === st.profile.rel ? ' on' : '') }, ko('talk.rel.' + d.rel)),
            st.progress[d.id] ? h('span', { class: 'tag ok' }, icon('check')) : null,
          ),
        ),
      ),
    ),
  );
  return { el, nav: 'talk' };
}

export function talkView(id) {
  const d = D.dialogues.find((x) => x.id === id);
  if (!d) return talkList();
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
