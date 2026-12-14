// TOPIK II 쓰기 연습: 문제를 보고 휴대폰에 쓰거나 종이에 쓴 뒤, 모범 답안과 점검 목록으로 스스로 확인한다.
// 앱은 채점하지 않는다. 쓴 글은 휴대폰 공유 창(없으면 복사)으로 다른 사람에게 보내 확인받는다.
import { h, add, clear, icon, toast, mmss } from '../ui.js';
import { bi, ko, sub, pick } from '../i18n.js';
import * as store from '../store.js';
import { D } from '../data.js';
import { pageHead, trEl, wordChip } from '../components.js';
import { rerender } from '../bus.js';
import { topikHome } from './topik.js';

// 원고지처럼 띄어쓰기도 한 칸으로 센다. 줄바꿈은 세지 않는다.
export function charCount(text) {
  return [...String(text || '').replace(/\r?\n/g, '')].length;
}

// 글말(-다)로 써야 하는 문제에서 '-요', '-습니다'로 끝난 문장 수
// '-니다'는 앞 글자가 '습'이거나 받침 ㅂ(합니다, 갑니다)일 때만 센다. '아니다'는 글말이다.
const hasBieup = (ch) => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 === 17; };
export function talkEndings(text) {
  return String(text || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim().replace(/[.!?'"’”)\s]+$/, ''))
    .filter((s) => /요$/.test(s) || (/.니다$/.test(s) && hasBieup(s.slice(-3, -2)))).length;
}

export function writeItems(type) {
  return (D.writing ? D.writing.items : []).filter((it) => it.type === type);
}

export function instText(t, it) {
  return t.inst.replace('{topic}', it.topic || '');
}

// 표·그래프를 글로 바꾼 것(공유할 때 쓴다)
function chartText(c) {
  const head = [c.title, c.by ? '조사 기관: ' + c.by : null, c.who ? '조사 대상: ' + c.who : null].filter(Boolean).join('\n');
  const rows = c.labels.map((l, i) => l + ': ' + c.series.map((s) => (c.series.length > 1 ? s.name + ' ' : '') + s.values[i] + c.unit).join(', '));
  const notes = (c.notes || []).map((n) => n.title + ': ' + n.items.join(', '));
  return [head, ...rows, ...notes].join('\n');
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 막대그래프와 꺾은선그래프. 숫자를 그래프 위에 적어서 읽기 쉽게 한다.
// 그래프 그림(문자열). 꺾은선은 계열마다 선 하나씩 그린다.
export function chartMarkup(c) {
  const W = 340;
  const H = 210;
  const top = 26;
  const base = 168;
  const max = Math.max(...c.series.flatMap((s) => s.values)) * 1.15;
  const y = (v) => base - ((base - top) * v) / max;
  const slot = (W - 20) / c.labels.length;
  const x0 = (i) => 10 + slot * i;
  const color = ['var(--indigo)', 'var(--seal)'];
  let g = `<line x1="8" y1="${base}" x2="${W - 8}" y2="${base}" stroke="var(--ink3)" stroke-width="1"/>`;
  if (c.kind === 'line') {
    const many = c.series.length > 1;
    c.series.forEach((s, k) => {
      const pts = s.values.map((v, i) => [x0(i) + slot / 2, y(v)]);
      g += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${color[k % 2]}" stroke-width="2.5"/>`;
      pts.forEach(([px, py], i) => {
        g += `<circle cx="${px}" cy="${py}" r="4.5" fill="${color[k % 2]}"/><text x="${px}" y="${py - 10}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${s.values[i]}${many ? '' : esc(c.unit)}</text>`;
      });
    });
  } else {
    const n = c.series.length;
    const bw = Math.min(34, (slot - 16) / n);
    c.labels.forEach((l, i) => {
      c.series.forEach((s, k) => {
        const bx = x0(i) + slot / 2 - (bw * n) / 2 + bw * k;
        const v = s.values[i];
        g += `<rect x="${bx}" y="${y(v)}" width="${bw - 3}" height="${base - y(v)}" fill="${color[k % 2]}" rx="2"/><text x="${bx + (bw - 3) / 2}" y="${y(v) - 5}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${v}</text>`;
      });
    });
  }
  c.labels.forEach((l, i) => {
    const words = l.split(' ');
    const lines = l.length > 6 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [l];
    lines.forEach((t, j) => {
      g += `<text x="${x0(i) + slot / 2}" y="${base + 17 + j * 15}" text-anchor="middle" font-size="12.5" fill="var(--ink2)">${esc(t)}</text>`;
    });
  });
  // 범례는 이름 길이만큼 자리를 잡아 오른쪽 끝에 맞춘다
  let lx = W - 4;
  const legend =
    c.series.length > 1
      ? c.series
          .map((s, k) => [s, k])
          .reverse()
          .map(([s, k]) => {
            lx -= Math.max(58, 27 + s.name.length * 12);
            return `<rect x="${lx}" y="4" width="11" height="11" fill="${color[k % 2]}"/><text x="${lx + 15}" y="14" font-size="12" fill="var(--ink2)">${esc(s.name)}</text>`;
          })
          .join('')
      : '';
  const unit = c.kind === 'line' && c.series.length === 1 ? '' : `<text x="10" y="14" font-size="12" fill="var(--ink3)">(단위: ${esc(c.unit)})</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}">${unit}${legend}${g}</svg>`;
}

function chartSvg(c) {
  const box = h('div', { class: 'w-chart-svg' });
  box.innerHTML = chartMarkup(c);
  return box;
}

export function chartEl(c) {
  return h(
    'figure',
    { class: 'w-chart' },
    h('figcaption', null, h('b', null, c.title), c.by || c.who ? h('span', null, [c.by ? '조사 기관: ' + c.by : null, c.who ? '조사 대상: ' + c.who : null].filter(Boolean).join(', ')) : null),
    chartSvg(c),
    (c.notes || []).map((n) => h('div', { class: 'w-note' }, h('b', null, n.title), h('ul', null, n.items.map((t) => h('li', null, t))))),
    h('p', { class: 'w-src' }, bi('write.chartSrc')),
  );
}

// 문제: 지시문, 글(빈칸) 또는 자료, 54번의 질문 세 개
function problemEl(t, it) {
  return h(
    'div',
    { class: 'w-problem' },
    h('div', { class: 'q-head' }, h('span', { class: 'q-no' }, t.no + '.'), h('div', { class: 'q-inst' }, h('p', { class: 'q-inst-ko' }, instText(t, it))), h('span', { class: 'q-pts' }, t.pts + '점')),
    it.text ? h('div', { class: 'passage box' }, it.text) : null,
    it.chart ? chartEl(it.chart) : null,
    it.lead ? h('div', { class: 'passage box' }, it.lead, h('ul', { class: 'w-points' }, it.points.map((p) => h('li', null, p)))) : null,
  );
}

function problemText(t, it) {
  const parts = [`TOPIK II 쓰기 ${t.no}번 연습: ${it.title}`, '', '[문제]', instText(t, it)];
  if (it.text) parts.push(it.text);
  if (it.chart) parts.push(chartText(it.chart));
  if (it.lead) parts.push(it.lead, ...it.points.map((p) => '- ' + p));
  return parts.join('\n');
}

async function share(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast(ko('write.copied'), sub('write.copied'));
  } catch {
    toast(ko('write.copyFail'), sub('write.copyFail'));
  }
}

function rec(id) {
  return store.get().writing[id] || null;
}
function saveRec(id, patch) {
  store.update((s) => {
    s.writing[id] = { ...(s.writing[id] || {}), ...patch, at: Date.now() };
  });
}

// #/topik/write/W3 → 그 유형에서 아직 안 한 첫 문제, #/topik/write/W3/2 → 두 번째 문제
export function writeView(type, n) {
  const t = D.writing && D.writing.types[type];
  const list = writeItems(type);
  if (!t || !list.length) return topikHome();
  let idx = n ? Math.min(Math.max(1, Number(n)), list.length) - 1 : Math.max(0, list.findIndex((it) => !(rec(it.id) || {}).shown));
  const it = list[idx];
  const r = rec(it.id) || {};
  const blanks = !!it.blanks;
  let timer = null;

  // 답 쓰는 칸
  const inputs = blanks
    ? it.blanks.map((b) =>
        h('textarea', { class: 'w-input w-blank', rows: '2', lang: 'ko', spellcheck: 'false', 'aria-label': b.mark, oninput: onType }, ((r.blanks || {})[b.mark]) || ''),
      )
    : [h('textarea', { class: 'w-input w-essay', rows: type === 'W4' ? '16' : '8', lang: 'ko', spellcheck: 'false', 'aria-label': ko('write.mine'), oninput: onType }, r.text || '')];
  const counter = h('p', { class: 'w-count', 'aria-live': 'polite' });
  const warn = h('p', { class: 'warn-text w-warn' });

  function current() {
    return blanks ? Object.fromEntries(it.blanks.map((b, i) => [b.mark, inputs[i].value])) : inputs[0].value;
  }
  function paintCount() {
    const text = blanks ? Object.values(current()).join('\n') : current();
    if (!blanks) {
      const c = charCount(text);
      const [a, b] = t.range;
      counter.textContent = ko('write.count', { n: c, a, b });
      counter.className = 'w-count ' + (c === 0 ? '' : c < a ? 'low' : c > b ? 'over' : 'ok');
    }
    const n2 = t.checks.includes('da') ? talkEndings(text) : 0;
    warn.textContent = n2 ? ko('write.talk', { n: n2 }) + ' ' + sub('write.talk', { n: n2 }) : '';
  }
  function onType() {
    saveRec(it.id, blanks ? { blanks: current() } : { text: current() });
    paintCount();
  }

  // 시간 재기(선택). 권장 시간을 넘기면 색이 바뀐다.
  const clock = h('span', { class: 'w-clock' }, '00:00');
  const clockBtn = h('button', { class: 'btn', type: 'button', onclick: toggleClock }, icon('clock'), h('span', null, ko('write.timer')));
  function toggleClock() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      clockBtn.lastChild.textContent = ko('write.timer');
      return;
    }
    const from = Date.now();
    timer = setInterval(() => {
      const sec = (Date.now() - from) / 1000;
      clock.textContent = mmss(sec);
      clock.classList.toggle('over', sec > t.minutes * 60);
    }, 500);
    clockBtn.lastChild.textContent = ko('write.timerStop');
  }

  const after = h('div', { class: 'w-after' });
  function reveal(paper) {
    if (timer) toggleClock();
    saveRec(it.id, { shown: true, paper: !!paper, ...(blanks ? { blanks: current() } : { text: current() }) });
    paintAfter();
    after.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function paintAfter() {
    const r2 = rec(it.id) || {};
    clear(after);
    if (!r2.shown) {
      add(
        after,
        h(
          'div',
          { class: 'btn-row' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => reveal(false) }, bi('write.done')),
          h('button', { class: 'btn', type: 'button', onclick: () => reveal(true) }, bi('write.paper')),
        ),
      );
      return;
    }
    const checks = r2.checks || {};
    const mine = blanks ? it.blanks.map((b) => `${b.mark} ${(r2.blanks || {})[b.mark] || ''}`).join('\n') : r2.text || '';
    const hasMine = blanks ? it.blanks.some((b) => ((r2.blanks || {})[b.mark] || '').trim()) : !!(r2.text || '').trim();
    add(
      after,
      h('h3', null, bi('write.model')),
      blanks
        ? h(
            'div',
            { class: 'w-model' },
            it.blanks.map((b) => h('p', null, h('b', null, b.mark + ' '), b.model, b.alts && b.alts.length ? h('span', { class: 'w-alts' }, ko('write.alts') + ' ' + b.alts.join(' / ')) : null)),
          )
        : h('div', { class: 'w-model passage' }, it.model, h('p', { class: 'w-count' }, ko('write.modelCount', { n: charCount(it.model) }))),
      h('p', { class: 'note' }, bi('write.oneExample')),
      it.useful ? [h('h3', null, bi('write.useful')), h('ul', { class: 'w-useful' }, it.useful.map((u) => h('li', null, u)))] : null,
      h('h3', null, bi('write.check')),
      h(
        'ul',
        { class: 'w-checks' },
        t.checks
          .filter((k) => !(r2.paper && k === 'length'))
          .map((k) =>
            h(
              'li',
              null,
              h(
                'label',
                null,
                h('input', {
                  type: 'checkbox',
                  checked: checks[k] ? true : null,
                  onchange: (e) => saveRec(it.id, { checks: { ...((rec(it.id) || {}).checks || {}), [k]: e.target.checked } }),
                }),
                bi('write.chk.' + k),
              ),
            ),
          ),
      ),
      h('h3', null, bi('write.send')),
      h('p', { class: 'desc' }, bi(r2.paper && !hasMine ? 'write.sendPaper' : 'write.send.d')),
      h(
        'div',
        { class: 'btn-row' },
        h(
          'button',
          { class: 'btn primary', type: 'button', onclick: () => share(problemText(t, it) + (hasMine ? `\n\n[내가 쓴 글${blanks ? '' : ` (${charCount(r2.text)}자)`}]\n${mine}` : '')) },
          icon('share'),
          h('span', null, ko(hasMine ? 'write.sendBtn' : 'write.sendProblem')),
        ),
        h(
          'button',
          {
            class: 'btn',
            type: 'button',
            onclick: () => {
              store.update((s) => {
                delete s.writing[it.id];
              });
              rerender();
            },
          },
          ko('write.again'),
        ),
      ),
      it.words && it.words.length ? [h('h3', null, bi('write.words')), h('div', { class: 'chips' }, it.words.map(wordChip))] : null,
    );
  }

  const nav = h(
    'div',
    { class: 'w-nav' },
    list.map((x, i) =>
      h('a', { class: 'w-dot' + (i === idx ? ' cur' : '') + ((rec(x.id) || {}).shown ? ' done' : ''), href: `#/topik/write/${type}/${i + 1}`, 'aria-label': `${i + 1}` }, String(i + 1)),
    ),
  );

  paintCount();
  paintAfter();
  const el = h(
    'div',
    { class: 'page write' },
    pageHead(h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, t.name.ko), h('span', { class: 'bi-sub' }, pick(t.name))), '#/topik'),
    nav,
    h('p', { class: 'note' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, t.guide.ko), trEl(t.guide, 'bi-sub'))),
    problemEl(t, it),
    h('div', { class: 'w-tools' }, h('span', { class: 'desc' }, ko('write.minutes', { m: t.minutes })), clockBtn, clock),
    h(
      'div',
      { class: 'w-answer' },
      blanks ? it.blanks.map((b, i) => h('label', { class: 'w-blank-row' }, h('b', null, b.mark), inputs[i])) : inputs[0],
      blanks ? null : counter,
      warn,
      h('p', { class: 'w-saved' }, ko('write.saved')),
    ),
    after,
    idx < list.length - 1 ? h('a', { class: 'btn big', href: `#/topik/write/${type}/${idx + 2}` }, bi('write.next')) : null,
  );
  return {
    el,
    nav: 'topik',
    cleanup: () => {
      if (timer) clearInterval(timer);
    },
  };
}

// TOPIK 화면의 쓰기 연습 줄: 유형별로 몇 문제를 했는지
export function writeRows() {
  if (!D.writing) return [];
  const w = store.get().writing;
  return Object.entries(D.writing.types).map(([type, t]) => {
    const list = writeItems(type);
    const done = list.filter((it) => (w[it.id] || {}).shown).length;
    return h(
      'li',
      null,
      h(
        'a',
        { class: 'row', href: '#/topik/write/' + type },
        h('span', { class: 'row-text' }, h('span', { class: 'bi' }, h('span', { class: 'bi-ko' }, t.name.ko), trEl(t.name, 'bi-sub'))),
        h('span', { class: 'row-meta' }, ko('write.rowMeta', { d: done, n: list.length })),
      ),
    );
  });
}
