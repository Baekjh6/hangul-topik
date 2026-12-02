// 듣기: 기기에 들어 있는 한국어 음성(브라우저 음성 합성)으로 읽는다. 녹음 파일은 쓰지 않는다.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voices = [];
let koVoices = [];
let rate = 0.9;
let token = 0;
const listeners = new Set();

function refresh() {
  if (!synth) return;
  voices = synth.getVoices() || [];
  koVoices = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang || ''));
  listeners.forEach((fn) => fn(status()));
}

export function initTts(onChange) {
  if (onChange) listeners.add(onChange);
  if (!synth) return;
  refresh();
  if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh);
  // 일부 기기는 목록을 늦게 알려 준다.
  setTimeout(refresh, 600);
  setTimeout(refresh, 2500);
}

// 'ok' 한국어 음성 있음 / 'none' 없음 / 'unknown' 기기가 목록을 알려 주지 않음(읽기를 시도해 본다)
export function status() {
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'none';
  if (koVoices.length) return 'ok';
  if (voices.length) return 'none';
  return 'unknown';
}

export function setRate(r) {
  rate = Math.min(1.2, Math.max(0.5, Number(r) || 0.9));
}

export function stop() {
  token++;
  if (synth) synth.cancel();
}

const PITCH = { M: 0.75, F: 1.2, N: 1, learner: 1.15, partner: 0.8, other: 1 };

function voiceFor(s) {
  if (!koVoices.length) return null;
  if (koVoices.length > 1 && (s === 'M' || s === 'partner')) {
    const male = koVoices.find((v) => /male|injoon|남/i.test(v.name) && !/female/i.test(v.name));
    if (male) return male;
  }
  return koVoices[0];
}

function utter(text, s, onend) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  const v = voiceFor(s);
  if (v) u.voice = v;
  u.rate = rate;
  u.pitch = PITCH[s] || 1;
  u.onend = onend;
  u.onerror = onend;
  return u;
}

// 한 문장 읽기
export function speak(text, { s = 'N', onEnd } = {}) {
  if (status() === 'none' || !text) {
    if (onEnd) onEnd();
    return false;
  }
  stop();
  const my = token;
  synth.speak(
    utter(text, s, () => {
      if (my === token && onEnd) onEnd();
    }),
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
