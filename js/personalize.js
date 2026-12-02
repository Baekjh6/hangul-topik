// 이름·나이·나라를 회화 문장에 넣는다.
// 규칙: 이름 뒤에는 받침에 따라 바뀌는 조사를 붙이지 않는다("{learner} 씨", "{learner}입니다"만 쓴다).

const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];

// 28 → "스물여덟" ("살" 앞에 쓰는 고유어 수)
export function nativeAge(n) {
  n = Math.floor(Number(n));
  if (!(n >= 1 && n <= 99)) return String(n);
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (o === 0) return t === 2 ? '스무' : TENS[t];
  return TENS[t] + ONES[o];
}

export const COUNTRY_NAMES = {
  vn: { ko: '베트남', vi: 'Việt Nam', th: 'เวียดนาม', my: 'ဗီယက်နမ်', lo: 'ຫວຽດນາມ', en: 'Vietnam' },
  th: { ko: '태국', vi: 'Thái Lan', th: 'ไทย', my: 'ထိုင်း', lo: 'ໄທ', en: 'Thailand' },
  mm: { ko: '미얀마', vi: 'Myanmar', th: 'เมียนมา', my: 'မြန်မာ', lo: 'ມຽນມາ', en: 'Myanmar' },
  la: { ko: '라오스', vi: 'Lào', th: 'ลาว', my: 'လာအို', lo: 'ລາວ', en: 'Laos' },
  other: { ko: '외국', vi: 'nước ngoài', th: 'ต่างประเทศ', my: 'နိုင်ငံခြား', lo: 'ຕ່າງປະເທດ', en: 'another country' },
};

export function values(profile, lang = 'ko') {
  const p = profile || {};
  const isKo = lang === 'ko';
  const names = COUNTRY_NAMES[p.country] || COUNTRY_NAMES.other;
  const typed = p.country === 'other' && p.countryText ? p.countryText : '';
  return {
    learner: (isKo && p.nameKo) || p.name || (isKo ? '학생' : 'Learner'),
    partner: (isKo && p.partnerKo) || p.partner || (isKo ? '친구' : 'Friend'),
    age: isKo ? nativeAge(p.age || 20) : String(p.age || 20),
    country: typed || names[lang] || names.en,
  };
}

// 문장을 조각으로 나눈다. 넣은 값은 hl=true (화면에서 형광펜 표시).
export function fillParts(text, profile, lang = 'ko') {
  const v = values(profile, lang);
  const parts = [];
  let last = 0;
  const re = /\{(learner|partner|age|country)\}/g;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), hl: false });
    parts.push({ text: v[m[1]], hl: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), hl: false });
  return parts;
}

export function fill(text, profile, lang = 'ko') {
  return fillParts(text || '', profile, lang)
    .map((p) => p.text)
    .join('');
}

// 내용 검사용: 이름 자리 뒤에 받침에 따라 바뀌는 조사가 오면 그 부분을 돌려준다.
export function particleProblems(koText) {
  const bad = [];
  const re = /\{(learner|partner)\}(?! 씨|입니다|입니까|[,.!?…"')\s]|$)(.{0,4})/g;
  let m;
  while ((m = re.exec(koText))) bad.push(m[0]);
  // "씨" 없이 이름만 부르고 띄어 쓴 경우도 조사 문제는 아니므로 허용한다.
  return bad;
}
