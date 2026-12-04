// 처음 입력: 국적, 이름, 대화 상대 이름(남편·친구), 나이. 국적을 고르면 설명 언어가 정해진다.
import { h, add, clear } from '../ui.js';
import { COUNTRIES, bi, ko, sub, setLang, getLang, NEEDS_REVIEW } from '../i18n.js';
import * as store from '../store.js';
import { gridWord, backLink } from '../components.js';
import { importInput } from '../backup.js';
import { rerender } from '../bus.js';

export function onboarding() {
  const st = store.get();
  const editing = !!st.profile;
  const f = {
    country: '',
    countryText: '',
    name: '',
    nameKo: '',
    rel: 'husband',
    partner: '',
    partnerKo: '',
    age: '',
    ...(st.profile || {}),
  };
  const el = h('div', { class: 'start' });

  const input = (key, opts = {}) =>
    h('input', {
      class: 'input',
      type: opts.type || 'text',
      value: f[key] ?? '',
      inputmode: opts.inputmode,
      maxlength: opts.maxlength || 30,
      min: opts.min,
      max: opts.max,
      autocomplete: 'off',
      autocapitalize: opts.type === 'number' ? null : 'words',
      lang: opts.lang,
      placeholder: opts.placeholder || '',
      oninput: (e) => {
        f[key] = e.target.value;
      },
    });

  const field = (labelKey, control, hintKey) =>
    h('label', { class: 'field' }, bi(labelKey, null, 'field-label'), control, hintKey ? h('span', { class: 'hint' }, bi(hintKey)) : null);

  function submit(e) {
    e.preventDefault();
    const name = f.name.trim();
    const partner = f.partner.trim();
    const age = Math.floor(Number(f.age));
    if (!f.country || !name || !partner || !(age >= 1 && age <= 99)) {
      err.hidden = false;
      err.scrollIntoView({ block: 'center' });
      return;
    }
    store.update((s) => {
      s.profile = {
        country: f.country,
        countryText: (f.countryText || '').trim(),
        name,
        nameKo: (f.nameKo || '').trim(),
        rel: f.rel,
        partner,
        partnerKo: (f.partnerKo || '').trim(),
        age,
      };
      s.settings.lang = getLang();
    });
    location.hash = '#/';
  }

  const err = h('p', { class: 'form-err', hidden: true, role: 'alert' });

  function paint() {
    clear(el);
    add(
      el,
      // 이미 쓰고 있는 사람이 정보를 바꾸러 왔을 때는 그만두고 돌아갈 수 있다.
      editing ? backLink('#/') : null,
      h('header', { class: 'start-head' }, gridWord('한국어'), h('h1', null, bi('start.title'))),
      h(
        'section',
        { class: 'start-sec' },
        h('h2', null, bi('start.country')),
        h(
          'div',
          { class: 'country-grid' },
          COUNTRIES.map((c) =>
            h(
              'button',
              {
                type: 'button',
                class: 'country' + (f.country === c.id ? ' on' : ''),
                'aria-pressed': f.country === c.id ? 'true' : 'false',
                onclick: () => {
                  f.country = c.id;
                  setLang(c.lang);
                  paint();
                },
              },
              h('span', { class: 'country-local', lang: c.lang }, c.local),
              h('span', { class: 'country-ko' }, c.ko || ko('start.other')),
            ),
          ),
        ),
      ),
    );
    if (!f.country) {
      // 다른 기기에서 내보낸 기록 파일이 있으면 여기서 바로 불러온다.
      if (!editing) {
        const file = importInput({
          onDone: () => {
            location.hash = '#/';
            rerender();
          },
        });
        el.append(h('p', { class: 'start-import' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => file.click() }, bi('set.import')), file));
      }
      return;
    }

    clear(err).append(bi('start.err'));
    err.hidden = true;
    const form = h(
      'form',
      { class: 'start-form', onsubmit: submit, novalidate: true },
      NEEDS_REVIEW.has(getLang()) ? h('p', { class: 'note review' }, bi('set.review')) : null,
      f.country === 'other' ? field('start.countryText', input('countryText')) : null,
      h(
        'section',
        { class: 'start-sec' },
        field('start.name', input('name'), 'start.nameHint'),
        field('start.nameKo', input('nameKo', { lang: 'ko', maxlength: 10 }), 'start.nameKoHint'),
        field('start.age', input('age', { type: 'number', inputmode: 'numeric', min: 1, max: 99, maxlength: 2 })),
      ),
      h(
        'section',
        { class: 'start-sec' },
        h('h2', null, bi('start.rel')),
        h(
          'div',
          { class: 'seg' },
          ['husband', 'friend'].map((r) =>
            h(
              'button',
              {
                type: 'button',
                class: 'seg-btn' + (f.rel === r ? ' on' : ''),
                'aria-pressed': f.rel === r ? 'true' : 'false',
                onclick: () => {
                  f.rel = r;
                  paint();
                },
              },
              bi('start.rel.' + r),
            ),
          ),
        ),
        field('start.partner', input('partner')),
        field('start.partnerKo', input('partnerKo', { lang: 'ko', maxlength: 10 })),
      ),
      err,
      h('button', { class: 'btn primary big', type: 'submit' }, bi(editing ? 'start.save' : 'start.go')),
      h('p', { class: 'hint center' }, bi('start.privacy')),
    );
    el.append(form);
  }

  paint();
  return { el, bare: true };
}
