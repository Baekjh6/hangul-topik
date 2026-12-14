// 내 공부: 단어장, 오답노트, 시험 기록, 설정(기록 내보내기·불러오기 포함).
import { h, add, clear, icon, ask, toast } from '../ui.js';
import { bi, ko, sub, LANGS, LANG_NAMES, NEEDS_REVIEW, setLang, getLang } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D, getUnit, isListening, picsOf } from '../data.js';
import { pageHead, trEl, sayBtn, questionHead, passageEl, optionsEl, explainEl, listenEl, recordAnswer, ttsNoneKey } from '../components.js';
import { rerender } from '../bus.js';
import { exportFile, importInput } from '../backup.js';
import { historyList } from './topik.js';
import { VERSION } from '../version.js';

const TABS = ['words', 'wrong', 'history', 'settings'];

function wordsTab() {
  const box = h('div', { class: 'stack' });
  let filter = 'todo';
  function draw() {
    const all = Object.values(store.get().words).sort((a, b) => (b.at || 0) - (a.at || 0));
    const list = filter === 'todo' ? all.filter((w) => !w.known) : all;
    clear(box);
    add(box,
      h(
        'div',
        { class: 'seg' },
        ['todo', 'all'].map((f) =>
          h('button', { type: 'button', class: 'seg-btn' + (filter === f ? ' on' : ''), onclick: () => ((filter = f), draw()) }, bi('words.' + f), ' ', f === 'all' ? all.length : all.filter((w) => !w.known).length),
        ),
      ),
      list.length
        ? h(
            'ul',
            { class: 'word-rows' },
            list.map((w) =>
              h(
                'li',
                { class: 'word-row' + (w.known ? ' known' : '') },
                h('div', { class: 'word-main' }, h('span', { class: 'word-ko' }, w.ko), sayBtn(w.ko), trEl(w)),
                h('span', { class: 'tag' }, ko('words.src.' + (w.src === 'wrong' ? 'wrong' : 'star'))),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'btn small' + (w.known ? ' on' : ''),
                    'aria-pressed': w.known ? 'true' : 'false',
                    onclick: () => {
                      store.update((s) => {
                        s.words[w.ko].known = !s.words[w.ko].known;
                        s.words[w.ko].at = Date.now();
                      });
                      draw();
                    },
                  },
                  icon('check'),
                  ko('words.known'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'btn small ghost',
                    onclick: () => {
                      store.update((s) => {
                        delete s.words[w.ko];
                      });
                      draw();
                    },
                  },
                  ko('words.remove'),
                ),
              ),
            ),
          )
        : h('p', { class: 'empty' }, bi('words.empty')),
    );
  }
  draw();
  return box;
}

// 오답 한 줄 요약: 물음의 첫 줄(없으면 지문이나 대본의 앞부분). 문화 읽을거리는 물음이 글마다 같아서 글 제목을 앞에 붙인다.
const summaryOf = (unit, q) => (unit.label ? unit.label + ': ' : '') + (q.q || (unit.passage || '').replace(/_/g, '') || (unit.script && unit.script[0].t) || '').split('\n')[0].slice(0, 28);

function wrongTab() {
  const st = store.get();
  const open = store.openWrongIds().filter((qid) => getUnit(st.wrong[qid].unitId));
  const solved = Object.values(st.wrong).filter((w) => w.solved).length;
  open.sort((a, b) => (st.wrong[b].at || 0) - (st.wrong[a].at || 0));
  return h(
    'div',
    { class: 'stack' },
    open.length ? h('a', { class: 'btn primary big', href: '#/review' }, bi('wrong.retry'), ' ', open.length) : null,
    solved ? h('p', { class: 'desc' }, ko('wrong.solved') + ' ' + solved) : null,
    open.length
      ? h(
          'div',
          { class: 'review-list' },
          open.map((qid) => {
            const w = st.wrong[qid];
            const unit = getUnit(w.unitId);
            const q = unit.questions[w.qi];
            return h(
              'details',
              { class: 'review-item no' },
              h('summary', null, icon('x'), h('span', { class: 'rv-ans' }, summaryOf(unit, q)), h('span', { class: 'rv-pts' }, ko('wrong.count', { n: w.count }))),
              h('div', { class: 'review-body' }, questionHead(unit, w.qi), passageEl(unit), optionsEl(q, { chosen: w.chosen, reveal: true, pics: picsOf(unit) }), explainEl(unit, q, { chosen: w.chosen })),
            );
          }),
        )
      : h('p', { class: 'empty' }, bi('wrong.empty')),
  );
}

// 음성 고르기: 기기에 한국어 음성이 둘 이상 있을 때 고를 수 있다. 누르면 그 음성으로 한 문장을 읽어 준다.
function voiceSection(st, setting) {
  const list = tts.koreanVoices();
  if (!list.length) return null;
  const picked = list.some((v) => v.name === st.settings.voice) ? st.settings.voice : '';
  const choose = (name) => {
    tts.setVoice(name);
    setting((s) => (s.settings.voice = name));
    tts.speak('안녕하세요. 만나서 반갑습니다.');
  };
  const item = (name, label) =>
    h(
      'button',
      { type: 'button', class: 'country' + (picked === name ? ' on' : ''), 'aria-pressed': picked === name ? 'true' : 'false', onclick: () => choose(name) },
      h('span', { class: 'country-local' }, label),
    );
  return h(
    'section',
    null,
    h('h2', null, bi('set.voice')),
    list.length > 1
      ? h('div', { class: 'lang-grid voice-grid' }, item('', bi('set.voice.auto')), list.map((v) => item(v.name, v.name)))
      : [h('p', { class: 'desc' }, list[0].name), h('p', { class: 'note' }, bi('set.voice.one'))],
    h('p', { class: 'note' }, bi('set.voice.tip')),
  );
}

function settingsTab() {
  const st = store.get();
  const fileInput = importInput();

  const setting = (fn) => {
    store.update(fn);
    rerender();
  };

  return h(
    'div',
    { class: 'settings' },
    h(
      'section',
      null,
      h('h2', null, bi('set.lang')),
      h(
        'div',
        { class: 'lang-grid' },
        LANGS.map((l) =>
          h(
            'button',
            {
              type: 'button',
              class: 'country' + (getLang() === l ? ' on' : ''),
              'aria-pressed': getLang() === l ? 'true' : 'false',
              onclick: () => {
                setLang(l);
                setting((s) => (s.settings.lang = l));
              },
            },
            h('span', { class: 'country-local', lang: l }, LANG_NAMES[l]),
            NEEDS_REVIEW.has(l) ? h('span', { class: 'tag' }, ko('set.reviewTag')) : null,
          ),
        ),
      ),
      NEEDS_REVIEW.has(getLang()) ? h('p', { class: 'note review' }, bi('set.review')) : null,
      h(
        'label',
        { class: 'check' },
        h('input', { type: 'checkbox', checked: st.settings.hideTr ? true : null, onchange: (e) => setting((s) => (s.settings.hideTr = e.target.checked)) }),
        bi('set.hideTr'),
      ),
    ),
    voiceSection(st, setting),
    h(
      'section',
      null,
      h('h2', null, bi('set.rate')),
      h(
        'div',
        { class: 'seg' },
        [
          ['set.rate.slow', 0.7],
          ['set.rate.normal', 0.9],
        ].map(([k, r]) =>
          h(
            'button',
            {
              type: 'button',
              class: 'seg-btn' + (st.settings.rate === r ? ' on' : ''),
              onclick: () => {
                tts.setRate(r);
                setting((s) => (s.settings.rate = r));
              },
            },
            bi(k),
          ),
        ),
      ),
      h('button', { class: 'btn', type: 'button', onclick: () => tts.speak('안녕하세요. 만나서 반갑습니다.') || toast(ko(ttsNoneKey()), sub(ttsNoneKey())) }, icon('sound'), bi('set.testVoice')),
      // 소리가 안 날 때 까닭을 알 수 있게 기기가 알려 준 값을 그대로 보여 준다.
      h('p', { class: 'note' }, tts.why() === 'api' ? bi('tts.inapp.title') : bi('set.voiceInfo', tts.info())),
    ),
    h(
      'section',
      null,
      h('h2', null, bi('set.profile')),
      h('p', { class: 'desc' }, [st.profile.name, st.profile.nameKo, st.profile.partner, st.profile.partnerKo].filter(Boolean).join(', ')),
      // 나라, 이름, 대화 상대, 나이를 처음 화면에서 다시 정한다. 기록은 그대로 남는다.
      h('a', { class: 'btn', href: '#/start' }, bi('set.profile.go')),
    ),
    h(
      'section',
      null,
      h('h2', null, bi('set.export')),
      h('p', { class: 'desc' }, bi('set.where')),
      h('p', { class: 'desc' }, bi('set.export.d')),
      h(
        'div',
        { class: 'btn-row' },
        h('button', { class: 'btn primary', type: 'button', onclick: exportFile }, bi('set.export')),
        h('button', { class: 'btn', type: 'button', onclick: () => fileInput.click() }, bi('set.import')),
        fileInput,
      ),
    ),
    h(
      'section',
      null,
      h('h2', null, bi('set.about')),
      h('p', { class: 'desc' }, bi('set.about.d')),
      // 그 기기가 쓰고 있는 버전(새 버전이 반영됐는지 볼 때 쓴다)
      h('p', { class: 'note app-version' }, ko('set.version') + ' ' + VERSION),
      h('div', { class: 'btn-row' }, h('a', { class: 'btn', href: D.blueprint.nuriUrl, target: '_blank', rel: 'noopener noreferrer' }, bi('set.nuri')), h('a', { class: 'btn', href: D.blueprint.officialUrl, target: '_blank', rel: 'noopener noreferrer' }, bi('topik.official'))),
    ),
    h(
      'section',
      null,
      h(
        'button',
        {
          class: 'btn danger',
          type: 'button',
          onclick: async () => {
            const ok = await ask({
              title: ko('set.reset.q'),
              body: h('p', null, sub('set.reset.q')),
              buttons: [
                { label: bi('set.reset'), value: true, kind: 'danger' },
                { label: bi('cancel'), value: false },
              ],
            });
            if (!ok) return;
            store.reset();
            location.hash = '#/start';
            rerender();
          },
        },
        bi('set.reset'),
      ),
    ),
  );
}

export function meView(tab) {
  const cur = TABS.includes(tab) ? tab : 'words';
  const body = cur === 'words' ? wordsTab() : cur === 'wrong' ? wrongTab() : cur === 'history' ? historyList() : settingsTab();
  const el = h(
    'div',
    { class: 'page me' },
    pageHead(bi('me.title')),
    h('div', { class: 'tabs', role: 'tablist' }, TABS.map((t) => h('a', { class: 'tab' + (t === cur ? ' on' : ''), href: '#/me/' + t, role: 'tab', 'aria-selected': t === cur ? 'true' : 'false' }, bi('me.' + t)))),
    body,
  );
  return { el, nav: 'me' };
}

// 오답 다시 풀기: 맞히면 "해결됨"으로 옮긴다.
export function reviewView() {
  const st = store.get();
  const ids = store.openWrongIds().filter((qid) => getUnit(st.wrong[qid].unitId));
  const body = h('div', { class: 'practice-body' });
  let i = 0;
  let chosen = null;
  let keyHandler = null;

  function draw() {
    clear(body);
    if (i >= ids.length) {
      add(body,h('p', { class: 'empty' }, bi(ids.length ? 'review.done' : 'wrong.empty')), h('a', { class: 'btn primary big', href: '#/me/wrong' }, bi('me.wrong')));
      keyHandler = null;
      return;
    }
    const w = st.wrong[ids[i]];
    const unit = getUnit(w.unitId);
    const q = unit.questions[w.qi];
    const pick = (n) => {
      if (chosen != null) return;
      chosen = n;
      recordAnswer(unit, w.qi, n, w.src || 'practice');
      draw();
    };
    const next = () => {
      tts.stop();
      i++;
      chosen = null;
      draw();
      window.scrollTo(0, 0);
    };
    add(body,
      h('p', { class: 'count' }, `${i + 1} / ${ids.length}`),
      isListening(unit) ? listenEl(unit) : null,
      passageEl(unit),
      h('div', { class: 'q' }, questionHead(unit, w.qi), optionsEl(q, { chosen, reveal: chosen != null, onChoose: pick, pics: picsOf(unit) }), chosen != null ? explainEl(unit, q, { chosen }) : null),
      chosen != null ? h('button', { class: 'btn primary big', type: 'button', onclick: next }, bi('quiz.next')) : null,
    );
    keyHandler = (e) => {
      const n = Number(e.key);
      if (chosen == null && n >= 1 && n <= 4) {
        pick(n);
        e.preventDefault();
      } else if (chosen != null && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        next();
        e.preventDefault();
      }
    };
  }
  draw();
  const el = h('div', { class: 'page practice' }, pageHead(bi('review.title'), '#/me/wrong'), body);
  return { el, nav: 'me', onKey: (e) => keyHandler && keyHandler(e), cleanup: () => tts.stop() };
}
