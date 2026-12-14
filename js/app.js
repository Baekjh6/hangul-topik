// 앱 시작, 화면 전환(주소의 # 뒤 경로), 메뉴.
import { h, icon, toast } from './ui.js';
import { setUi, setLang, bi, ko, sub } from './i18n.js';
import * as store from './store.js';
import * as tts from './tts.js';
import { loadData, D, ensureLevel, missingLevels } from './data.js';
import { onboarding } from './views/onboarding.js';
import { home } from './views/home.js';
import { hangulList, hangulStep } from './views/hangul.js';
import { learnHub, levelView, unitView } from './views/learn.js';
import { talkList, talkView, wordSetView } from './views/talk.js';
import { cultureList, cultureView } from './views/culture.js';
import { topikHome, practiceView } from './views/topik.js';
import { examView, resultView } from './views/examview.js';
import { paperView } from './views/paperview.js';
import { writeView } from './views/write.js';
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
  [/^\/words\/([\w-]+)$/, wordSetView],
  [/^\/culture$/, cultureList],
  [/^\/culture\/([\w-]+)$/, cultureView],
  [/^\/topik$/, topikHome],
  [/^\/topik\/practice\/(\w+)$/, practiceView],
  [/^\/topik\/write\/(W\d)(?:\/(\d+))?$/, writeView],
  [/^\/exam(?:\/(2))?$/, examView],
  [/^\/paper\/([12])(?:\/(full|mini))?(?:\/([0-9a-z]{1,8}))?$/, paperView],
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
  // 새 버전이 준비되어 있으면 화면을 옮기는 이때 새로 연다(가려던 화면이 새 버전으로 열린다).
  if (reloadWhenSafe && !path.startsWith('/exam')) {
    reloadWhenSafe = false;
    location.reload();
    return;
  }
  if (!store.get().profile && path !== '/start') {
    location.replace('#/start');
    return;
  }
  if (current && current.cleanup) current.cleanup();
  tts.stop();
  // 이 화면이나 기록(진도, 오답, 풀던 시험)이 가리키는 단계 파일을 아직 받지 않았으면 먼저 받고 다시 그린다.
  const need = missingLevels(idsInUse(path));
  if (need.length) {
    current = null;
    root.replaceChildren(h('p', { class: 'boot' }, bi('level.loading')));
    Promise.all(need.map(ensureLevel)).then(() => {
      if ((location.hash.replace(/^#/, '') || '/') === path) render();
    });
    return;
  }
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

// 화면 주소와 기록에 나오는 단원·문제 id들. 단계 파일을 받을지 정하는 데 쓴다.
function idsInUse(path) {
  const st = store.get();
  const ids = [...Object.keys(st.progress), ...Object.values(st.wrong).map((w) => w.unitId)];
  if (st.active && Array.isArray(st.active.items)) for (const it of st.active.items) ids.push(it.unitId);
  const unit = path.match(/^\/unit\/([\w-]+)$/);
  if (unit) ids.push(unit[1]);
  // 단계 화면은 그 단계의 앞머리로 된 id 하나를 넣어 같은 방식으로 찾는다.
  const level = path.match(/^\/level\/([\w-]+)$/);
  const lv = level && D.levels.find((l) => l.id === level[1]);
  if (lv && lv.prefix) ids.push(lv.prefix + '-u00');
  return ids;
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
    navigator.serviceWorker
      .register('sw.js')
      .then(watchUpdates)
      .catch(() => {});
  }
}

// 새 버전 받기. 이 앱은 한 번 열면 화면을 새로 열지 않고 계속 쓰기 때문에(폰에서는 며칠씩 열려 있다),
// 새 버전이 올라와도 열어 둔 화면은 예전 그대로다. 그래서
//  1) 화면으로 돌아올 때와 화면을 옮길 때 새 버전이 있는지 물어보고,
//  2) 새 버전이 준비되면 다음에 화면을 옮길 때 한 번 새로 연다(시험을 보는 중에는 하지 않는다).
let reloadWhenSafe = false;
function watchUpdates(reg) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // 처음 설치될 때의 신호는 새 버전이 아니다.
    if (!controlled) {
      controlled = true;
      return;
    }
    reloadWhenSafe = true;
    if (document.hidden && !location.hash.startsWith('#/exam')) location.reload();
    else toast(ko('app.updated'), sub('app.updated'));
  });
  let last = Date.now();
  const check = () => {
    if (Date.now() - last < 60000) return;
    last = Date.now();
    reg.update().catch(() => {});
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check();
  });
  window.addEventListener('hashchange', check);
}

boot();
