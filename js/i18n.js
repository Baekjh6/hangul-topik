// 설명 언어. 화면의 중심은 한글이고, 번역은 그 아래 작은 글씨로 붙는다.
import { h } from './ui.js';

export const LANGS = ['vi', 'th', 'my', 'lo', 'en'];
export const LANG_NAMES = {
  vi: 'Tiếng Việt',
  th: 'ภาษาไทย',
  my: 'မြန်မာဘာသာ',
  lo: 'ພາສາລາວ',
  en: 'English',
};
// 원어민이 아직 확인하지 않은 번역
export const NEEDS_REVIEW = new Set(['my', 'lo']);

export const COUNTRIES = [
  { id: 'vn', ko: '베트남', lang: 'vi', local: 'Việt Nam' },
  { id: 'th', ko: '태국', lang: 'th', local: 'ประเทศไทย' },
  { id: 'mm', ko: '미얀마', lang: 'my', local: 'မြန်မာ' },
  { id: 'la', ko: '라오스', lang: 'lo', local: 'ລາວ' },
  { id: 'other', ko: '', lang: 'en', local: 'Other country' },
];

export function langForCountry(id) {
  const c = COUNTRIES.find((x) => x.id === id);
  return c ? c.lang : 'en';
}

let UI = {};
let lang = 'en';

export function setUi(u) {
  UI = u || {};
}
export function setLang(l) {
  lang = LANGS.includes(l) ? l : 'en';
  if (typeof document !== 'undefined') document.documentElement.dataset.lang = lang;
}
export function getLang() {
  return lang;
}

export function fmt(s, p) {
  if (!p) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in p ? String(p[k]) : m));
}

// 화면 글자: 한국어
export function ko(key, p) {
  const e = UI[key];
  return e ? fmt(e.ko, p) : key;
}
// 화면 글자: 지금 설명 언어
export function sub(key, p) {
  const e = UI[key];
  return e ? fmt(e[lang] || e.en || '', p) : '';
}
// 학습 내용의 번역 고르기 (없으면 영어)
export function pick(T) {
  return T ? T[lang] || T.en || '' : '';
}

// 한글 + 작은 번역 한 쌍
export function bi(key, p, cls = '') {
  return h(
    'span',
    { class: 'bi ' + cls },
    h('span', { class: 'bi-ko' }, ko(key, p)),
    h('span', { class: 'bi-sub', lang }, sub(key, p)),
  );
}
