// 홈: 인사와 메뉴.
import { h } from '../ui.js';
import { bi, ko, sub } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { values } from '../personalize.js';
import { gridWord } from '../components.js';

export function ttsBanner() {
  if (tts.status() !== 'none') return null;
  return h('div', { class: 'banner warn', role: 'note' }, h('strong', null, bi('tts.none.title')), h('p', null, bi('tts.none.body')));
}

function tile(href, titleKey, descKey, opts = {}) {
  const inner = [
    h('span', { class: 'tile-glyph', 'aria-hidden': 'true' }, opts.glyph || ''),
    h(
      'span',
      { class: 'tile-text' },
      bi(titleKey, null, 'tile-title'),
      descKey
        ? h('span', { class: 'bi tile-desc' }, h('span', { class: 'bi-ko' }, ko(descKey, opts.params)), h('span', { class: 'bi-sub' }, sub(descKey, opts.subParams || opts.params)))
        : null,
    ),
    opts.soon ? h('span', { class: 'tag' }, ko('soon')) : null,
  ];
  return opts.soon ? h('div', { class: 'tile soon' }, inner) : h('a', { class: 'tile ' + (opts.cls || ''), href }, inner);
}

export function home() {
  const st = store.get();
  const v = values(st.profile, 'ko');
  const wordCount = Object.values(st.words).filter((w) => !w.known).length;
  const wrongCount = store.openWrongIds().length;
  const hasKoName = !!(st.profile.nameKo && st.profile.nameKo.length <= 6);

  const el = h(
    'div',
    { class: 'home' },
    h(
      'header',
      { class: 'hero' },
      gridWord(hasKoName ? st.profile.nameKo : '한글', 'hero-grid'),
      h(
        'div',
        { class: 'hero-text' },
        h('h1', null, ko('home.hello', { name: v.learner })),
        h('p', { class: 'hero-sub' }, sub('home.hello', { name: st.profile.name })),
      ),
    ),
    ttsBanner(),
    st.active ? h('a', { class: 'banner go', href: '#/exam' }, bi('home.resume')) : null,
    h(
      'nav',
      { class: 'tiles', 'aria-label': ko('nav.learn') },
      tile('#/hangul', 'home.hangul', 'home.hangul.d', { glyph: 'ㄱ' }),
      tile('#/level/beginner1', 'home.b', 'home.b.d', { glyph: '초' }),
      tile('#/level/inter1', 'home.i', null, { glyph: '중' }),
      tile('#/level/adv1', 'home.a', null, { glyph: '고' }),
      tile('#/talk', 'home.talk', 'home.talk.d', { glyph: '말', params: { partner: v.partner }, subParams: { partner: st.profile.partner }, cls: 'accent' }),
      tile('#/topik', 'home.topik', 'home.topik.d', { glyph: '시', cls: 'exam' }),
    ),
    h(
      'div',
      { class: 'today' },
      h('a', { class: 'today-item', href: '#/me/words' }, h('b', null, wordCount), bi('home.words')),
      h('a', { class: 'today-item', href: '#/me/wrong' }, h('b', null, wrongCount), bi('home.wrong')),
    ),
  );
  return { el, nav: 'home' };
}
