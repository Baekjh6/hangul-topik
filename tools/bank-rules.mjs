// TOPIK 문제 은행 규칙. 묶음 하나(또는 여러 개)가 형식과 유형별 약속을 지키는지 보고,
// 어긴 것을 글로 돌려준다. 자동 검사(tests/)와 tools/check-batch.mjs가 같이 쓴다.

export const LANGS = ['ko', 'vi', 'th', 'my', 'lo', 'en'];
const KEYS = ['id', 'type', 'script', 'passage', 'box', 'chart', 'charts', 'questions', 'vocab'];
const MARKS = ['㉠', '㉡', '㉢', '㉣'];
const SEQ = ['가', '나', '다', '라'];

// 두 물음 유형의 첫 물음에 쓰는 문장
export const BLANK_Q = '㉠에 들어갈 알맞은 말을 고르십시오.';
export const INSERT_Q = '다음 문장이 들어갈 곳을 고르십시오.';

const isT = (x) => x && typeof x === 'object' && LANGS.every((l) => typeof x[l] === 'string' && x[l].trim());

// 번역 칸에 다른 나라 글자가 들어가지 않았는지 본다(예: 라오어 칸에 태국 글자).
const SCRIPT = { th: /[฀-๿]/, lo: /[຀-໿]/, my: /[က-႟]/ };
const HANGUL = /[가-힣]/;
export function scriptProblems(T) {
  const out = [];
  if (!isT(T)) return out;
  if (!HANGUL.test(T.ko)) out.push('ko 칸에 한글이 없음');
  for (const l of ['th', 'lo', 'my']) {
    if (!SCRIPT[l].test(T[l])) out.push(`${l} 칸에 그 나라 글자가 없음`);
    for (const other of ['th', 'lo', 'my']) if (other !== l && SCRIPT[other].test(T[l])) out.push(`${l} 칸에 ${other} 글자가 섞임`);
  }
  for (const l of ['vi', 'en']) {
    for (const other of ['th', 'lo', 'my']) if (SCRIPT[other].test(T[l])) out.push(`${l} 칸에 ${other} 글자가 섞임`);
    if (!/[A-Za-z]/.test(T[l])) out.push(`${l} 칸에 로마자가 없음`);
  }
  return out;
}
const count = (text, part) => text.split(part).length - 1;

function speakersAlternate(script) {
  return script.every((l, i) => ['M', 'F'].includes(l.s) && (i === 0 || l.s !== script[i - 1].s));
}

export function unitProblems(u, blueprint) {
  const out = [];
  if (!u || typeof u !== 'object') return ['묶음이 객체가 아님'];
  const bad = (m) => out.push(`${u.id || '?'}: ${m}`);

  const m = /^t([12])-([LRHK]\d+)-(\d{2,3})$/.exec(u.id || '');
  if (!m) bad('id 모양이 다름 (예: t1-L1-05, TOPIK II는 t2-H1-05)');
  else if (m[2] !== u.type) bad(`id와 type이 다름 (${u.type})`);
  else if ((m[1] === '2') !== ['H', 'K'].includes(u.type[0])) bad('t2 묶음은 H·K 유형, t1 묶음은 L·R 유형');
  const group = [...blueprint.sections.flatMap((s) => s.groups), ...((blueprint.topik2 || {}).groups || []), ...((blueprint.topik2listening || {}).groups || [])].find((g) => g.type === u.type);
  if (!group) {
    bad('구성표에 없는 유형 ' + u.type);
    return out;
  }
  for (const k of Object.keys(u)) if (!KEYS.includes(k)) bad('모르는 항목 ' + k);

  // 물음
  const qs = Array.isArray(u.questions) ? u.questions : [];
  if (qs.length !== group.perUnit) bad(`물음 수 ${qs.length} (이 유형은 ${group.perUnit})`);
  qs.forEach((q, i) => {
    const w = `물음${i + 1}`;
    if (typeof q.q !== 'string') bad(w + ': q가 글자가 아님');
    if (qs.length > 1 && !(q.q || '').trim()) bad(w + ': 두 물음 유형은 q가 있어야 함');
    if (qs.length === 1 && !['R8', 'H9', 'K2'].includes(u.type) && (q.q || '').trim()) bad(w + ': 한 물음 유형은 q를 비워 둠');
    const o = q.options;
    if (!Array.isArray(o) || o.length !== 4 || o.some((x) => typeof x !== 'string' || !x.trim())) bad(w + ': 보기는 글자 4개');
    else if (new Set(o.map((x) => x.trim())).size !== 4) bad(w + ': 보기가 겹침');
    if (![1, 2, 3, 4].includes(q.answer)) bad(w + ': answer는 1~4');
    if (!isT(q.exp)) bad(w + ': 해설 여섯 언어');
    else if (LANGS.some((l) => /[①②③④]|[1-4]\s*번/.test(q.exp[l]))) bad(w + ': 해설에 보기 번호를 쓰지 않음 (보기 순서를 바꿔도 맞아야 함)');
    for (const p of scriptProblems(q.exp)) bad(`${w} 해설: ${p}`);
  });

  // 단어
  const v = u.vocab;
  if (!Array.isArray(v) || v.length < 2 || v.length > 5) bad('단어는 2~5개');
  else {
    v.forEach((x, i) => {
      if (!isT(x)) bad(`단어${i + 1}: 여섯 언어`);
      for (const p of scriptProblems(x)) bad(`단어${i + 1}(${x.ko}): ${p}`);
    });
    if (new Set(v.map((x) => x && x.ko)).size !== v.length) bad('단어가 겹침');
  }

  if (['L', 'K'].includes(u.type[0])) {
    if ('passage' in u || 'box' in u) bad('듣기에는 passage, box를 쓰지 않음');
    const s = u.script;
    if (!Array.isArray(s) || !s.length || s.some((l) => !l || !['M', 'F', 'N'].includes(l.s) || typeof l.t !== 'string' || !l.t.trim())) {
      bad('대본 줄 형식 ({s: M|F|N, t})');
      return out;
    }
    for (const l of s) {
      if (/\d/.test(l.t)) bad('대본의 숫자는 한글로: ' + l.t);
      if (/[A-Za-z]/.test(l.t)) bad('대본에 로마자를 쓰지 않음: ' + l.t);
    }
    const n = s.length;
    if (['L1', 'L2'].includes(u.type) && !(n === 1 && s[0].s !== 'N')) bad('대본은 한 줄 (M 또는 F)');
    // 그림 유형(L5)도 두 줄 대화다. 보기 글은 그림 설명(정답 확인 뒤와 화면 읽기 프로그램에만 보인다)이고, 그림 파일은 img/topik/<id>-1~4.webp (tests/가 확인한다).
    if (['L3', 'L4', 'L5'].includes(u.type) && !(n === 2 && speakersAlternate(s))) bad('대본은 두 줄 (M과 F)');
    if (['L6', 'L7'].includes(u.type) && !(n === 4 && speakersAlternate(s))) bad('대본은 네 줄 (M과 F가 번갈아)');
    if (u.type === 'L8' && !(n >= 4 && n <= 8 && s.every((l) => l.s === s[0].s))) bad('대본은 한 사람이 말하는 4~8줄');
    if (['L9', 'L10'].includes(u.type) && !(n === 6 && speakersAlternate(s))) bad('대본은 여섯 줄 (M과 F가 번갈아)');
    // TOPIK II 듣기(K): K1 세 줄, K2·K4 네 줄 대화, K3 네 줄(대화 또는 한 사람의 안내), K5 여섯 줄 대화
    if (u.type === 'K1' && !(n === 3 && speakersAlternate(s))) bad('대본은 세 줄 (M과 F가 번갈아)');
    if (['K2', 'K4'].includes(u.type) && !(n === 4 && speakersAlternate(s))) bad('대본은 네 줄 (M과 F가 번갈아)');
    if (u.type === 'K3' && !(n === 4 && (speakersAlternate(s) || s.every((l) => l.s === 'N')))) bad('대본은 네 줄 (M과 F가 번갈아, 또는 모두 N)');
    if (u.type === 'K5' && !(n === 6 && speakersAlternate(s))) bad('대본은 여섯 줄 (M과 F가 번갈아)');
    // K8 강연(듣기 41~50번): 한 사람이 길게 말한다
    if (u.type === 'K8' && !(n >= 5 && n <= 8 && s.every((l) => l.s === s[0].s) && s.reduce((a, l) => a + l.t.length, 0) >= 300)) bad('강연은 한 사람이 말하는 5~8줄, 모두 300자 이상');
    // K6 그림(보기 글은 그림 설명, 그림 파일은 img/topik/), K7 그래프 보기 네 개(charts)
    if (u.type === 'K6' && !(n === 3 && speakersAlternate(s))) bad('대본은 세 줄 (M과 F가 번갈아)');
    if (u.type === 'K7' && !(n >= 3 && n <= 5 && s.every((l) => l.s === s[0].s))) bad('대본은 한 사람이 말하는 3~5줄');
    if ((u.type === 'K7') !== !!u.charts) bad('그래프 보기(charts)는 K7에만, 꼭 있어야 함');
    if (u.charts && !(u.charts.length === 4 && u.charts.every((c) => ['line', 'bar'].includes(c.kind) && c.title && c.labels.length >= 3 && c.values.length === c.labels.length && c.values.every((v) => v >= 0 && v <= 100) && (c.kind === 'line' || (c.unit && c.values.reduce((a, b) => a + b, 0) === 100))))) bad('그래프 보기 형식 (막대의 합은 100)');
    if (u.type === 'K2' && !/^(여자|남자)가 이어서 할 행동으로 가장 알맞은 것을 고르십시오\.$/.test((qs[0] || {}).q || '')) bad('물음은 "여자가(남자가) 이어서 할 행동으로 가장 알맞은 것을 고르십시오."');
  } else {
    if ('script' in u) bad('읽기에는 script를 쓰지 않음');
    const p = u.passage;
    if (typeof p !== 'string' || !p.trim()) {
      bad('지문이 없음');
      return out;
    }
    if (typeof u.box !== 'boolean') bad('box는 true/false');
    if (['R2', 'H1', 'H10'].includes(u.type) && count(p, '(     )') !== 1) bad('빈칸 "(     )"(공백 5칸)이 꼭 하나');
    if (['R3', 'R9'].includes(u.type) && u.box !== true) bad('안내문·편지 유형은 box: true');
    if (u.type === 'R3' && p.split('\n').filter((x) => x.trim()).length < 4) bad('안내문은 네 줄 이상');
    if (['R6', 'R10', 'H5', 'H15'].includes(u.type)) {
      if (count(p, '( ㉠ )') !== 1) bad('빈칸 "( ㉠ )"이 꼭 하나');
      if (qs[0] && qs[0].q !== BLANK_Q) bad(`첫 물음은 "${BLANK_Q}"`);
    }
    const under = ['H6', 'H12'].includes(u.type);
    if (under !== /_/.test(p) || (under && !/^[^_]*_[^_]+_[^_]*$/.test(p))) bad('밑줄(_…_)은 H6·H12에 꼭 하나');
    if ((u.type === 'H13') !== !!u.chart) bad('도표(chart)는 H13에만, 꼭 있어야 함');
    if (u.chart && !(u.chart.title && u.chart.unit && (u.chart.series || []).length && u.chart.series.every((s) => s.values.length === u.chart.labels.length))) bad('도표 형식');
    if (['H7', 'H8'].includes(u.type) && u.box !== true) bad('안내문·기사 제목 유형은 box: true');
    // 읽기 44~47번: 앞 번호의 두 물음(H5)보다 길어야 한다
    if (['H15', 'H16'].includes(u.type) && p.length < 320) bad(`지문이 짧음 (${p.length}자, 320자 이상)`);
    if (u.type === 'H11') {
      if (count(p, '( ㉠ )') !== 1) bad('빈칸 "( ㉠ )"이 꼭 하나');
      if (qs.filter((q) => q.q === BLANK_Q).length !== 1) bad(`물음 하나는 "${BLANK_Q}"`);
    }
    if (['R7', 'H3'].includes(u.type)) {
      const lines = p.split('\n');
      if (lines.length !== 4 || !lines.every((x, i) => x.startsWith(`(${SEQ[i]}) `))) bad('지문은 (가)~(라)로 시작하는 네 줄');
      for (const q of qs)
        for (const o of q.options || []) {
          const got = [...String(o).matchAll(/\((가|나|다|라)\)/g)].map((x) => x[1]);
          if (!/^\([가-라]\)-\([가-라]\)-\([가-라]\)-\([가-라]\)$/.test(o) || new Set(got).size !== 4) bad('보기는 "(다)-(라)-(가)-(나)" 모양: ' + o);
        }
    }
    if (['R8', 'H9'].includes(u.type)) {
      let at = -1;
      for (const mk of MARKS) {
        const i = p.indexOf(`( ${mk} )`);
        if (count(p, `( ${mk} )`) !== 1 || i < at) bad(`"( ${mk} )" 자리가 하나씩 순서대로 있어야 함`);
        at = i;
      }
      const q0 = qs[0];
      if (q0) {
        if (!(q0.q || '').startsWith(INSERT_Q + '\n『') || !(q0.q || '').endsWith('』')) bad(`첫 물음은 "${INSERT_Q}" 다음 줄에 『넣을 문장』`);
        if ((q0.options || []).join() !== MARKS.join()) bad('첫 물음의 보기는 ㉠ ㉡ ㉢ ㉣');
      }
    }
  }
  return out;
}

// 여러 묶음을 함께 볼 때: id 중복, 정답 번호 쏠림
export function setProblems(units, blueprint, { balance = true } = {}) {
  const out = [];
  const seen = new Set();
  const ans = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let n = 0;
  for (const u of units) {
    out.push(...unitProblems(u, blueprint));
    if (seen.has(u.id)) out.push('id가 겹침: ' + u.id);
    seen.add(u.id);
    for (const q of u.questions || [])
      if (ans[q.answer] != null) {
        ans[q.answer]++;
        n++;
      }
  }
  if (balance && n >= 12)
    for (const k of [1, 2, 3, 4])
      if (ans[k] < n * 0.17 || ans[k] > n * 0.33) out.push(`정답 번호가 쏠림: ${k}번이 ${ans[k]}/${n} (번호마다 17~33%)`);
  return out;
}

export function summary(units) {
  const types = {};
  const ans = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let questions = 0;
  for (const u of units) {
    types[u.type] = (types[u.type] || 0) + 1;
    for (const q of u.questions || []) {
      questions++;
      if (ans[q.answer] != null) ans[q.answer]++;
    }
  }
  return { units: units.length, questions, types, answers: ans };
}
