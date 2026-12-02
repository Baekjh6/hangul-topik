// 듣기: 기기에 들어 있는 한국어 음성(브라우저 음성 합성)으로 읽는다. 녹음 파일은 쓰지 않는다.

// 개발용 주소 ?notts: 읽어 주는 기능이 없는 화면(다른 앱 안에서 열린 화면)을 흉내 낸다.
const off = typeof location !== 'undefined' && /[?&]notts\b/.test(location.search || '');
const synth = !off && typeof window !== 'undefined' ? window.speechSynthesis || null : null;
let voices = [];
let koVoices = [];
let rate = 0.9;
let token = 0;
const listeners = new Set();

let chosen = ''; // 설정에서 고른 음성 이름. 비어 있으면 자동으로 고른다.

// 자연스러운 정도. 이름으로 짐작한다: Edge의 "Online (Natural)" 음성 > Chrome의 Google 음성, 애플의 고품질 음성 > 기본 음성.
function quality(v) {
  const name = v.name || '';
  if (/natural|neural/i.test(name)) return 3;
  if (/google|enhanced|premium|고품질/i.test(name)) return 2;
  return 1;
}
const isMale = (v) => /injoon|hyunsu|bongjin|gookmin|minsu|남성|남자|\bmale/i.test(v.name || '');

function refresh() {
  if (!synth) return;
  voices = synth.getVoices() || [];
  // 한국어 음성을 자연스러운 것부터 늘어놓는다(같은 정도면 기기가 알려 준 순서).
  koVoices = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang || '')).sort((a, b) => quality(b) - quality(a));
  listeners.forEach((fn) => fn(status()));
}

// 설정 화면의 음성 고르기에 쓰는 목록
export function koreanVoices() {
  return koVoices.map((v) => ({ name: v.name, male: isMale(v) }));
}
export function setVoice(name) {
  chosen = typeof name === 'string' ? name : '';
}

export function initTts(onChange) {
  if (onChange) listeners.add(onChange);
  if (!synth) return;
  refresh();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
  // 일부 기기는 목록을 늦게 알려 준다.
  for (const ms of [600, 2500]) {
    const t = setTimeout(refresh, ms);
    if (t && t.unref) t.unref(); // 자동 검사가 이 시간을 기다리지 않게 한다(브라우저에는 영향 없음)
  }
}

// 'ok' 한국어 음성 있음 / 'none' 없음 / 'unknown' 기기가 목록을 알려 주지 않음(읽기를 시도해 본다)
export function status() {
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'none';
  if (koVoices.length) return 'ok';
  if (voices.length) return 'none';
  return 'unknown';
}

// 소리를 낼 수 없는 까닭.
// 'api': 이 화면에 읽어 주는 기능이 없다. 안드로이드에서 카카오톡 같은 다른 앱 안에 열린 화면이 그렇다(Chrome으로 열면 된다).
// 'voice': 기능은 있는데 기기에 한국어 음성이 없다(기기 설정에서 설치한다).
// '': 소리를 낼 수 있거나 아직 모른다.
export function why() {
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'api';
  return status() === 'none' ? 'voice' : '';
}

// 설정 화면에 보여 주는 값: 기기가 알려 준 음성 수와 그 가운데 한국어 음성 수
export function info() {
  return { n: voices.length, k: koVoices.length };
}

export function setRate(r) {
  rate = Math.min(1.2, Math.max(0.5, Number(r) || 0.9));
}

export function stop() {
  token++;
  if (synth) synth.cancel();
}

// 음성이 하나뿐일 때 말하는 사람을 구분하는 높낮이. 여자 말과 학습자 말은 그대로 둔다(올리면 기계 소리처럼 들린다).
const PITCH = { M: 0.78, F: 1, N: 1, learner: 1, partner: 0.8, other: 0.9 };

// 기본 음성: 설정에서 고른 음성, 없으면 가장 자연스러운 여자 음성
function mainVoice() {
  if (!koVoices.length) return null;
  return koVoices.find((v) => v.name === chosen) || koVoices.find((v) => !isMale(v)) || koVoices[0];
}

function voiceFor(s) {
  const main = mainVoice();
  if (!main) return null;
  if (s === 'M' || s === 'partner') return koVoices.find(isMale) || main;
  return main;
}

// 한글 기초의 글자 하나("아", "나")는 보통 빠르기로 읽으면 너무 짧게 지나가서 천천히 읽는다.
const SLOW = 0.6;

function utter(text, s, onend, slow) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  const v = voiceFor(s);
  if (v) {
    try {
      u.voice = v;
    } catch {
      // 음성을 지정하지 못해도 언어(ko-KR)만으로 읽게 둔다.
    }
  }
  u.rate = slow ? Math.max(0.4, Math.round(rate * SLOW * 100) / 100) : rate;
  // 남자 음성과 여자 음성이 따로 있으면 높낮이를 건드리지 않는다.
  const main = mainVoice();
  u.pitch = v && main && isMale(v) !== isMale(main) ? 1 : PITCH[s] || 1;
  u.onend = onend;
  u.onerror = onend;
  return u;
}

// 한 문장 읽기. slow: 글자 하나를 천천히(길게) 읽는다.
export function speak(text, { s = 'N', onEnd, slow = false } = {}) {
  if (status() === 'none' || !text) {
    if (onEnd) onEnd();
    return false;
  }
  stop();
  const my = token;
  synth.speak(
    utter(
      text,
      s,
      () => {
        if (my === token && onEnd) onEnd();
      },
      slow,
    ),
  );
  return true;
}

// 여러 줄을 차례로 읽기. lines: [{s, t}]
export function speakScript(lines, { onLine, onEnd, gap = 450 } = {}) {
  if (status() === 'none' || !lines || !lines.length) {
    if (onEnd) onEnd();
    return false;
  }
  stop();
  const my = token;
  let i = 0;
  const next = () => {
    if (my !== token) return;
    if (i >= lines.length) {
      if (onEnd) onEnd();
      return;
    }
    const line = lines[i++];
    if (onLine) onLine(line, i - 1);
    synth.speak(utter(line.t, line.s, () => setTimeout(next, gap)));
  };
  next();
  return true;
}
