// 자료(막대·꺾은선 그래프). 쓰기 53번과 읽기 도표 문제가 같이 쓴다.
import { h } from './ui.js';
import { bi } from './i18n.js';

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
