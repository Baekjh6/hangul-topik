// 앱 시작, 화면 전환(주소의 # 뒤 경로), 메뉴.
import { h, icon } from './ui.js';
import { setUi, setLang, bi, ko } from './i18n.js';
import * as store from './store.js';
import * as tts from './tts.js';
import { loadData, D } from './data.js';
import { onboarding } from './views/onboarding.js';
import { home } from './views/home.js';
import { hangulList, hangulStep } from './views/hangul.js';
import { learnHub, levelView, unitView } from './views/learn.js';
import { talkList, talkView } from './views/talk.js';
import { topikHome, practiceView } from './views/topik.js';
import { examView, resultView } from './views/examview.js';
import { meView, reviewView } from './views/me.js';

const ROUTES = [
  [/^\/start$/, onboarding],
  [/^\/$/, home],
  [/^\/learn$/, learnHub],
  [/^\/hangul$/, hangulList],
  [/^\/hangul\/([\w-]+)$/, hangulStep],
  [/^\/level\/([\w-]+)$/, levelView],
  [/^\/unit\/([\w-]+)$/, unitView],
  [/^\/talk$/, talkList],
  [/^\/talk\/([\w-]+)$/, talkView],
  [/^\/topik$/, topikHome],
  [/^\/topik\/practice\/(\w+)$/, practiceView],
  [/^\/exam$/, examView],
  [/^\/result\/([\w-]+)$/, resultView],
  [/^\/review$/, reviewView],
  [/^\/me$/, meView],
  [/^\/me\/(\w+)$/, meView],
];

const NAV = [
  ['home', '#/', 'home', 'nav.home'],
  ['learn', '#/learn', 'book', 'nav.learn'],
  ['talk', '#/talk', 'talk', 'nav.talk'],
  ['topik', '#/topik', 'exam', 'nav.topik'],
  ['me', '#/me', 'me', 'nav.me'],
];

const root = document.getElementById('app');
let current = null;
let lastPath = null;

function navEl(active) {
  return h(
    'nav',
    { class: 'nav', 'aria-label': ko('app.name') },
    h('a', { class: 'brand', href: '#/' }, h('span', { class: 'cell sm' }, '한'), h('span', { class: 'cell sm' }, '글'), h('span', { class: 'brand-rest' }, 'TOPIK')),
    NAV.map(([id, href, ic, key]) =>
      h('a', { class: 'nav-item' + (id === active ? ' on' : ''), href, 'aria-current': id === active ? 'page' : null }, icon(ic), bi(key)),
    ),
  );
}

function render() {
  const path = location.hash.replace(/^#/, '') || '/';
  if (!store.get().profile && path !== '/start') {
    location.replace('#/start');
    return;
  }
  if (current && current.cleanup) current.cleanup();
  tts.stop();
  let view = null;
  for (const [re, fn] of ROUTES) {
    const m = path.match(re);
    if (m) {
      view = fn(...m.slice(1));
      break;
    }
  }
  if (!view) view = home();
  current = view;
  document.body.classList.toggle('hide-tr', !!store.get().settings.hideTr);
  root.replaceChildren(h('div', { class: 'shell' + (view.bare ? ' bare' : '') }, view.bare ? null : navEl(view.nav), h('main', { class: 'main', id: 'main' }, view.el)));
  if (path !== lastPath) window.scrollTo(0, 0);
  lastPath = path;
}

function failScreen(err) {
  root.replaceChildren(
    h(
      'div',
      { class: 'boot' },
      h('p', null, '학습 내용을 불러오지 못했어요. 인터넷에 연결한 뒤 다시 열어 주세요.'),
      h('p', { class: 'hint' }, 'Could not load the lessons. Please connect to the internet and reload.'),
      h('p', { class: 'hint' }, String(err && err.message ? err.message : err)),
      h('button', { class: 'btn primary', type: 'button', onclick: () => location.reload() }, '다시 열기'),
    ),
  );
}

async function boot() {
  store.init();
  try {
    await loadData();
  } catch (err) {
    failScreen(err);
    return;
  }
  setUi(D.ui);
  setLang(store.get().settings.lang);
  tts.setRate(store.get().settings.rate);
  tts.setVoice(store.get().settings.voice);
  let ttsState = tts.status();
  tts.initTts((s) => {
    // 음성 목록이 늦게 도착해 상태가 바뀌면 안내 문구를 고치기 위해 다시 그린다(시험 중에는 그대로 둔다).
    if (s !== ttsState) {
      ttsState = s;
      if (!location.hash.startsWith('#/exam') && !location.hash.startsWith('#/start')) render();
    }
  });

  window.addEventListener('hashchange', render);
  window.addEventListener('app:render', render);
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
    if (current && current.onKey) current.onKey(e);
  });
  // 번역 숨기기를 켰을 때: 누르면 그 번역만 보인다.
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('hide-tr')) return;
    const tr = e.target.closest && e.target.closest('.tr');
    if (tr) tr.classList.toggle('show');
  });
  render();

  // 오프라인 사용(홈 화면 추가). 개발용 주소 ?nosw 에서는 등록하지 않는다.
  if ('serviceWorker' in navigator && !location.search.includes('nosw')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
