// 모의시험: 문제 뽑기와 채점. 화면과 상관없는 순수 계산만 둔다(테스트하기 쉽게).

export function rngFrom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function byType(bank) {
  const m = {};
  for (const u of bank) (m[u.type] ||= []).push(u);
  return m;
}

function groupUnits(g) {
  return (g.to - g.from + 1) / (g.perUnit || 1);
}

// 시험 자리에 낼 유형. 그림 유형(image)은 은행에 그 자리를 채울 만큼 그림 문제가 있을 때만 내고,
// 모자라면 fallback 유형(대화 문제)으로 바꿔 낸다.
export function slotType(g, pool) {
  if (!g.image) return g.type;
  return (pool[g.type] || []).length >= groupUnits(g) ? g.type : g.fallback;
}

// 정식 시험(실제와 같은 문항 수)에 필요한 유형별 묶음 수
export function fullNeeds(blueprint, bank = []) {
  const pool = byType(bank);
  const need = {};
  for (const sec of blueprint.sections) {
    for (const g of sec.groups) {
      const t = slotType(g, pool);
      need[t] = (need[t] || 0) + groupUnits(g);
    }
  }
  return need;
}

export function canFull(blueprint, bank, sectionIds) {
  const pool = byType(bank);
  const need = {};
  for (const sec of blueprint.sections) {
    if (sectionIds && !sectionIds.includes(sec.id)) continue;
    for (const g of sec.groups) {
      const t = slotType(g, pool);
      need[t] = (need[t] || 0) + groupUnits(g);
    }
  }
  return Object.entries(need).every(([t, n]) => (pool[t] || []).length >= n);
}

// 후보를 섞은 뒤, 최근에 푼 묶음은 뒤로 보내고 n개를 고른다.
function take(cands, n, rng, avoid, used) {
  const list = shuffle(
    cands.filter((u) => !used.has(u.id)),
    rng,
  );
  list.sort((x, y) => (avoid.has(x.id) ? 1 : 0) - (avoid.has(y.id) ? 1 : 0));
  const got = list.slice(0, n);
  got.forEach((u) => used.add(u.id));
  return got;
}

// 같은 유형이라도 앞 번호에는 짧은 글(maxLen), 뒤 번호에는 긴 글(minLen)을 낸다.
// 길이에 맞는 묶음이 자리 수보다 적으면 길이를 따지지 않는다.
function fitLength(cands, g, used) {
  if (!g || !(g.minLen || g.maxLen)) return cands;
  const fit = cands.filter((u) => (u.passage || '').length >= (g.minLen || 0) && (u.passage || '').length <= (g.maxLen || Infinity));
  return fit.filter((u) => !used.has(u.id)).length >= groupUnits(g) ? fit : cands;
}

// mode: 'full' = 실제 시험과 같은 구성, 'mini' = 구성표의 축소판
// only: 볼 영역 id 목록(없으면 전체). avoid: 최근에 푼 묶음 id.
export function buildExam({ blueprint, bank, mode = 'mini', rng = Math.random, avoid = new Set(), only = null }) {
  const pool = byType(bank);
  const order = {};
  blueprint.sections.forEach((s) =>
    s.groups.forEach((g, i) => {
      if (!(g.type in order)) order[g.type] = i;
    }),
  );
  const used = new Set();
  const sections = [];
  let no = 0;
  let short = false;

  for (const sec of blueprint.sections) {
    if (only && !only.includes(sec.id)) continue;
    // TOPIK II 읽기는 실제 시험처럼 1번부터 다시 센다(구성표의 번호가 1에서 시작하는 영역).
    if (sec.groups[0].from === 1) no = 0;
    const fullCount = sec.groups.reduce((s, g) => s + (g.to - g.from + 1), 0);
    const plan =
      mode === 'full'
        ? sec.groups.map((g) => ({ types: [slotType(g, pool)], units: groupUnits(g), group: g }))
        : sec.mini.map((m) => ({ types: m.types, units: m.units, group: null }));
    const items = [];
    const typeCount = {};
    for (const p of plan) {
      const cands = fitLength(p.types.flatMap((t) => pool[t] || []), p.group, used);
      const got = take(cands, p.units, rng, avoid, used);
      if (got.length < p.units) short = true;
      got.sort((x, y) => order[x.type] - order[y.type]);
      let pi = 0;
      for (const u of got) {
        const own = sec.groups.find((g) => g.type === u.type);
        u.questions.forEach((q, qi) => {
          no++;
          let pts;
          if (p.group) pts = p.group.points[pi++ % p.group.points.length];
          else {
            const k = typeCount[u.type] || 0;
            pts = own ? own.points[k % own.points.length] : 3;
            typeCount[u.type] = k + 1;
          }
          items.push({ no, qid: `${u.id}#${qi}`, unitId: u.id, qi, type: u.type, pts });
        });
      }
    }
    const minutes =
      mode === 'full' ? sec.minutes : Math.max(1, Math.round((sec.minutes * items.length) / fullCount));
    sections.push({ id: sec.id, minutes, items });
  }
  return {
    examId: blueprint.id,
    mode,
    short,
    sections,
    minutes: sections.reduce((s, x) => s + x.minutes, 0),
    count: sections.reduce((s, x) => s + x.items.length, 0),
  };
}

export function gradeFor(blueprint, score) {
  const sorted = blueprint.grades.slice().sort((a, b) => b.min - a.min);
  for (const g of sorted) if (score >= g.min) return g.grade;
  return 0;
}

// getUnit(id) → 묶음. 영역마다 맞힌 배점 비율을 실제 만점으로 바꾼다(축소판은 "환산 점수").
export function grade(exam, answers, getUnit, blueprint) {
  const wrong = [];
  let correct = 0;
  let count = 0;
  const sections = exam.sections.map((sec) => {
    const bp = blueprint.sections.find((s) => s.id === sec.id);
    let raw = 0;
    let max = 0;
    let ok = 0;
    for (const it of sec.items) {
      const q = getUnit(it.unitId).questions[it.qi];
      max += it.pts;
      count++;
      if (answers[it.qid] === q.answer) {
        raw += it.pts;
        ok++;
        correct++;
      } else wrong.push(it.qid);
    }
    return {
      id: sec.id,
      raw,
      max,
      correct: ok,
      count: sec.items.length,
      converted: max ? Math.round((raw / max) * bp.points) : 0,
      outOf: bp.points,
    };
  });
  const converted = sections.reduce((s, x) => s + x.converted, 0);
  const outOf = sections.reduce((s, x) => s + x.outOf, 0);
  const complete = sections.length === blueprint.sections.length;
  return {
    sections,
    converted,
    outOf,
    complete,
    grade: complete && (blueprint.grades || []).length ? gradeFor(blueprint, converted) : null,
    correct,
    count,
    wrong,
  };
}

// 시험지 모양: 이어지는 같은 유형을 "※ [1~4] 지시문" 한 덩어리로 묶는다. 한 지문에 물음이 둘인 묶음은 따로 한 덩어리가 된다.
// instOf: 유형이 달라도 지시문이 같으면 한 덩어리로 본다(읽기 9~12번의 글과 도표).
// pts: 덩어리 안의 배점이 모두 같으면 그 값, 다르면 null(문항마다 적는다).
export function paperBlocks(items, instOf = (type) => type) {
  const out = [];
  for (const it of items) {
    const last = out[out.length - 1];
    const isSet = items.filter((x) => x.unitId === it.unitId).length > 1;
    if (last && (isSet ? last.unitId === it.unitId : !last.unitId && instOf(last.type) === instOf(it.type))) last.items.push(it);
    else out.push({ type: it.type, unitId: isSet ? it.unitId : null, items: [it] });
  }
  for (const b of out) b.pts = b.items.every((x) => x.pts === b.items[0].pts) ? b.items[0].pts : null;
  return out;
}
