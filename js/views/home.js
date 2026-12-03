// 홈: 인사와 메뉴.
import { h, toast } from '../ui.js';
import { bi, ko, sub } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { values } from '../personalize.js';
import { gridWord } from '../components.js';

// 소리를 낼 수 없을 때의 안내. 까닭에 따라 문구가 다르다(tts.why).
export function ttsBanner() {
  const why = tts.why();
  if (!why) return null;
  if (why === 'voice') return h('div', { class: 'banner warn', role: 'note' }, h('strong', null, bi('tts.none.title')), h('p', null, bi('tts.none.body')));

  // 다른 앱 안에서 열린 화면: Chrome으로 여는 단추와 주소 복사 단추를 준다.
  const url = location.origin + location.pathname;
  const ua = navigator.userAgent || '';
  let open = '';
  if (/KAKAOTALK/i.test(ua)) open = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
  else if (/Android/i.test(ua))
    open = `intent://${location.host}${location.pathname}#Intent;scheme=${location.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      const box = h('textarea', { readonly: true, class: 'offscreen' });
      box.value = url;
      document.body.append(box);
      box.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      box.remove();
    }
    // 복사가 안 되는 화면에서는 주소를 그대로 보여 준다.
    if (ok) toast(ko('tts.inapp.copied'), sub('tts.inapp.copied'));
    else toast(url);
  };
  return h(
    'div',
    { class: 'banner warn', role: 'note' },
    h('strong', null, bi('tts.inapp.title')),
    h('p', null, bi('tts.inapp.body')),
    h(
      'div',
      { class: 'btn-row banner-actions' },
      open ? h('a', { class: 'btn primary', href: open }, bi('tts.inapp.open')) : null,
      h('button', { class: 'btn', type: 'button', onclick: copy }, bi('tts.inapp.copy')),
    ),
  );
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
        // 처음 입력 화면으로 돌아가는 길
        h('a', { class: 'hero-edit', href: '#/start' }, bi('set.profile')),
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
      tile('#/culture', 'culture.title', 'culture.lead', { glyph: '문', cls: 'wide' }),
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
