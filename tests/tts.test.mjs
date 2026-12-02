// 음성 상태 판단 자동 검사. 실행: node --test tests/
// tts.js는 불러올 때 window.speechSynthesis를 읽으므로, 기기마다 다른 상황을 흉내 내어 매번 새로 불러온다.
import test from 'node:test';
import assert from 'node:assert/strict';

let n = 0;
let spoken = []; // 음성 합성에 넘어간 문장들
async function load(voices, { api = true, search = '' } = {}) {
  spoken = [];
  globalThis.window = api ? { speechSynthesis: { getVoices: () => voices, cancel() {}, speak: (u) => spoken.push(u) } } : {};
  globalThis.location = { search };
  if (api)
    globalThis.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
  else delete globalThis.SpeechSynthesisUtterance;
  const tts = await import(`../js/tts.js?case=${++n}`);
  tts.initTts();
  return tts;
}

test('읽어 주는 기능이 없는 화면(안드로이드에서 다른 앱 안에 열린 화면)은 음성이 없는 기기와 구분한다', async () => {
  const tts = await load([], { api: false });
  assert.equal(tts.status(), 'none');
  assert.equal(tts.why(), 'api');
  assert.equal(tts.speak('안녕하세요'), false);
});

test('음성은 있는데 한국어 음성이 없는 기기', async () => {
  const tts = await load([{ lang: 'vi-VN', name: 'Vietnamese' }, { lang: 'en-US', name: 'English' }]);
  assert.equal(tts.status(), 'none');
  assert.equal(tts.why(), 'voice');
  assert.deepEqual(tts.info(), { n: 2, k: 0 });
});

test('안드로이드처럼 언어를 ko_KR로 알려 주는 기기도 한국어 음성으로 본다', async () => {
  const tts = await load([{ lang: 'en_US', name: 'English United States' }, { lang: 'ko_KR', name: 'Korean South Korea' }]);
  assert.equal(tts.status(), 'ok');
  assert.equal(tts.why(), '');
  assert.deepEqual(tts.info(), { n: 2, k: 1 });
});

test('음성 목록을 아직 알려 주지 않은 기기는 읽기를 시도한다', async () => {
  const tts = await load([]);
  assert.equal(tts.status(), 'unknown');
  assert.equal(tts.why(), '');
  assert.equal(tts.speak('안녕하세요'), true);
});

test('한글 기초의 글자 소리는 보통 문장보다 천천히 읽는다', async () => {
  const tts = await load([{ lang: 'ko-KR', name: 'Korean' }]);
  tts.setRate(0.9);
  tts.speak('안녕하세요');
  tts.speak('아', { slow: true });
  assert.equal(spoken.length, 2);
  assert.equal(spoken[0].text, '안녕하세요');
  assert.equal(spoken[0].rate, 0.9);
  assert.equal(spoken[1].text, '아');
  assert.ok(spoken[1].rate <= 0.9 * 0.65 && spoken[1].rate >= 0.4, '글자 소리의 빠르기 ' + spoken[1].rate);
  // 읽는 속도를 가장 느리게 해 두어도 너무 느려지지 않는다.
  tts.setRate(0.5);
  tts.speak('나', { slow: true });
  assert.ok(spoken[2].rate >= 0.4);
});

const HEAMI = { lang: 'ko-KR', name: 'Microsoft Heami - Korean (Korean)', localService: true };
const GOOGLE = { lang: 'ko-KR', name: 'Google 한국의', localService: false };
const SUNHI = { lang: 'ko-KR', name: 'Microsoft SunHi Online (Natural) - Korean (Korea)', localService: false };
const INJOON = { lang: 'ko-KR', name: 'Microsoft InJoon Online (Natural) - Korean (Korea)', localService: false };

test('자연스러운 음성이 있으면 그것을 먼저 쓰고, 남자 음성이 따로 있으면 남자 말에 쓴다', async () => {
  const tts = await load([HEAMI, { lang: 'en-US', name: 'Microsoft Zira' }, INJOON, GOOGLE, SUNHI]);
  assert.deepEqual(
    tts.koreanVoices().map((v) => v.name),
    [INJOON.name, SUNHI.name, GOOGLE.name, HEAMI.name],
    '자연스러운 음성부터 늘어놓는다',
  );
  tts.speak('안녕하세요', { s: 'F' });
  tts.speak('안녕하세요', { s: 'M' });
  tts.speak('안녕하세요', { s: 'N' });
  assert.equal(spoken[0].voice.name, SUNHI.name);
  assert.equal(spoken[1].voice.name, INJOON.name);
  assert.equal(spoken[2].voice.name, SUNHI.name);
  // 진짜 남자·여자 음성을 쓸 때는 높낮이를 건드리지 않는다.
  assert.deepEqual(spoken.map((u) => u.pitch), [1, 1, 1]);
});

test('음성이 하나뿐이면 여자 말은 그대로 두고 남자 말만 조금 낮춘다', async () => {
  const tts = await load([HEAMI]);
  tts.speak('안녕하세요', { s: 'F' });
  tts.speak('안녕하세요', { s: 'learner' });
  tts.speak('안녕하세요', { s: 'M' });
  assert.equal(spoken[0].pitch, 1, '높낮이를 올리면 기계 소리처럼 들린다');
  assert.equal(spoken[1].pitch, 1);
  assert.ok(spoken[2].pitch < 1 && spoken[2].pitch >= 0.7);
  assert.equal(spoken[2].voice.name, HEAMI.name);
});

test('설정에서 고른 음성을 쓴다. 그 음성이 없는 기기에서는 자동으로 고른다', async () => {
  const tts = await load([HEAMI, GOOGLE]);
  tts.speak('가', { s: 'F' });
  assert.equal(spoken[0].voice.name, GOOGLE.name, '자동: Google 음성이 기본 음성보다 먼저');
  tts.setVoice(HEAMI.name);
  tts.speak('가', { s: 'F' });
  assert.equal(spoken[1].voice.name, HEAMI.name);
  tts.setVoice('다른 기기에서 고른 음성');
  tts.speak('가', { s: 'F' });
  assert.equal(spoken[2].voice.name, GOOGLE.name);
});

test('개발용 주소 ?notts 는 읽어 주는 기능이 없는 화면을 흉내 낸다', async () => {
  const tts = await load([{ lang: 'ko-KR', name: 'Korean' }], { search: '?notts' });
  assert.equal(tts.status(), 'none');
  assert.equal(tts.why(), 'api');
});
