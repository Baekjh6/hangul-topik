// TOPIK II 듣기 K6(그림 고르기)의 그림을 선 그림 SVG로 그린다.
// 쓰는 법: node tools/draw-pictures.mjs 나갈폴더   → t2-K6-01-1.svg ... (640px WebP로 바꿔 img/topik/에 넣는다)
// 사람은 손과 발의 자리만 정하면 팔꿈치와 무릎을 계산해서 그린다. 바닥은 y=590이다.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const r1 = (n) => Math.round(n * 10) / 10;
const line = (pts, w = 4, extra = '') => `<polyline points="${pts.map((p) => p.map(r1).join(',')).join(' ')}" fill="none" stroke="#000" stroke-width="${w}" ${extra}/>`;
const P = (d, fill = '#fff', w = 4) => `<path d="${d}" fill="${fill}" stroke="#000" stroke-width="${w}"/>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${o.f || '#fff'}" stroke="#000" stroke-width="${o.w || 4}"/>`;
const C = (x, y, r, f = '#fff', w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#000" stroke-width="${w}"/>`;
const E = (x, y, a, b, f = '#fff', w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="#000" stroke-width="${w}"/>`;

// 두 마디(길이 a, b)로 from에서 to까지. 닿지 않으면 닿는 데까지만 뻗는다.
function bend(from, to, a, b, side) {
  let dx = to[0] - from[0];
  let dy = to[1] - from[1];
  let d = Math.hypot(dx, dy) || 1;
  const max = a + b - 0.5;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
    d = max;
  }
  const t = (a * a - b * b + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, a * a - t * t));
  const mid = [from[0] + (dx * t) / d + (side * -dy * hgt) / d, from[1] + (dy * t) / d + (side * dx * hgt) / d];
  return [from, mid, [from[0] + dx, from[1] + dy]];
}
// 통이 있는 팔다리: 굵은 검은 선 위에 조금 가는 흰 선
const limb = (pts, w) => line(pts, w, 'stroke-linecap="round" stroke-linejoin="round"') + `<polyline points="${pts.map((p) => p.map(r1).join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="${w - 8}" stroke-linecap="round" stroke-linejoin="round"/>`;

// who: m|f, x: 몸 가운데, dir: 보는 쪽(1 오른쪽, -1 왼쪽), up: 바닥에서 올라간 높이, hip: 엉덩이 높이, lean: 윗몸 기울기(px)
// l, r: 뒤쪽 팔, 앞쪽 팔의 손 자리
function person({ who, x, dir = 1, up = 0, hip = 365, lean = 0, hands = [], feet }) {
  const hy = hip - up;
  const sx = x + lean;
  const sy = hy - 150 + Math.abs(lean) * 0.25;
  const ft = feet || [[x - 24, 582 - up], [x + 24, 582 - up]];
  const arm = (h, k) => {
    const s = [sx + (k ? 30 : -30), sy + 16];
    const to = h || [s[0] + (k ? 12 : -12), s[1] + 150];
    // 팔꿈치가 아래로 가는 쪽을 고른다
    const a = bend(s, to, 80, 80, 1);
    const b = bend(s, to, 80, 80, -1);
    const pts = a[1][1] > b[1][1] ? a : b;
    const e = pts[2];
    return C(r1(e[0]), r1(e[1]), 12) + limb([pts[0], pts[1], [pts[1][0] + (e[0] - pts[1][0]) * 0.86, pts[1][1] + (e[1] - pts[1][1]) * 0.86]], 32);
  };
  const leg = (k) => {
    const pts = bend([x + (k ? 17 : -17), hy + 4], ft[k], 108, 108, -dir);
    const e = pts[2];
    const toe = P(`M${r1(e[0] - 17 * dir)},${r1(e[1] + 10)} Q${r1(e[0] - 18 * dir)},${r1(e[1] - 12)} ${r1(e[0])},${r1(e[1] - 10)} Q${r1(e[0] + 34 * dir)},${r1(e[1] - 6)} ${r1(e[0] + 34 * dir)},${r1(e[1] + 10)} Z`, who === 'm' ? '#000' : '#fff');
    return toe + limb([pts[0], pts[1], [e[0], e[1] - 12]], 42);
  };
  const torso =
    P(`M${sx - 46},${sy + 22} Q${sx - 44},${sy - 4} ${sx - 14},${sy - 10} L${sx + 14},${sy - 10} Q${sx + 44},${sy - 4} ${sx + 46},${sy + 22} L${x + 38},${hy + 14} Q${x},${hy + 22} ${x - 38},${hy + 14} Z`) +
    (who === 'f' ? P(`M${sx - 16},${sy - 12} L${sx + 4 * dir},${sy + 14} L${sx + 16},${sy - 12} L${sx + 24},${sy + 12} L${sx + 4 * dir},${sy + 18} L${sx - 24},${sy + 12} Z`) + line([[sx + 4 * dir, sy + 18], [x + 4 * dir, hy + 16]], 3) : `<path d="M${sx - 18},${sy - 8} Q${sx},${sy + 10} ${sx + 18},${sy - 8}" fill="none" stroke="#000" stroke-width="4"/>`);
  const hx = sx + 4 * dir;
  const cy = sy - 62;
  const d = dir;
  const at = (a, b) => `${r1(hx + a * d)},${r1(cy + b)}`;
  const neck = P(`M${sx - 12},${sy - 4} L${sx - 12},${sy - 34} L${sx + 12},${sy - 34} L${sx + 12},${sy - 4}`);
  const face = P(`M${at(-38, -14)} Q${at(-40, 26)} ${at(-12, 40)} Q${at(12, 50)} ${at(28, 34)} Q${at(42, 14)} ${at(38, -18)} Q${at(0, -56)} ${at(-38, -14)} Z`);
  const ear = `<path d="M${at(-26, 0)} Q${at(-42, -8)} ${at(-40, 8)} Q${at(-36, 20)} ${at(-26, 14)}" fill="#fff" stroke="#000" stroke-width="4"/>`;
  const features =
    `<ellipse cx="${r1(hx + 6 * d)}" cy="${r1(cy + 2)}" rx="3.4" ry="5"/><ellipse cx="${r1(hx + 26 * d)}" cy="${r1(cy + 2)}" rx="3.4" ry="5"/>` +
    `<path d="M${at(0, -10)} L${at(11, -12)} M${at(21, -12)} L${at(32, -10)} M${at(18, 6)} L${at(22, 14)} L${at(16, 15)} M${at(8, 25)} Q${at(17, 31)} ${at(25, 24)}" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>`;
  const hair =
    who === 'm'
      ? P(`M${at(-42, 8)} Q${at(-54, -44)} ${at(-12, -54)} Q${at(36, -60)} ${at(44, -14)} L${at(38, -8)} L${at(30, -26)} L${at(20, -16)} L${at(8, -28)} L${at(-4, -16)} L${at(-18, -24)} L${at(-28, -2)} L${at(-32, 10)} Z`, '#000', 2)
      : P(`M${at(-38, 18)} Q${at(-56, -42)} ${at(-8, -54)} Q${at(38, -58)} ${at(42, -10)} L${at(37, 2)} Q${at(30, -22)} ${at(6, -28)} Q${at(-12, -18)} ${at(-26, -2)} L${at(-30, 18)} Z`, '#000', 2) + P(`M${at(-38, -26)} Q${at(-74, -44)} ${at(-80, 2)} Q${at(-82, 42)} ${at(-62, 66)} Q${at(-66, 24)} ${at(-46, -2)} Z`, '#000', 2);
  // 보는 쪽의 먼 팔을 먼저 그린다
  return { body: leg(dir > 0 ? 1 : 0) + leg(dir > 0 ? 0 : 1) + neck + torso + face + ear + features + hair, armL: arm(hands[0], 0), armR: arm(hands[1], 1) };
}
const all = (p) => p.armL + p.body + p.armR;
const both = (p) => p.body + p.armL + p.armR;

// 물건
const floor = (x0 = -200, x1 = 900) => line([[x0, 594], [x1, 594]], 4);
const chair = (x) => R(x - 55, 455, 110, 16) + R(x - 50, 471, 10, 122) + R(x + 40, 471, 10, 122) + line([[x - 40, 530], [x + 40, 530]]);
const chairBack = (x, d) => R(d > 0 ? x - 55 : x + 43, 320, 12, 136) + R(x - 55, 455, 110, 16) + R(x - 50, 471, 10, 122) + R(x + 40, 471, 10, 122);
const lampCord = (x, y) => line([[x, -300], [x, y - 40]]) + P(`M${x - 16},${y - 40} L${x + 16},${y - 40} L${x + 52},${y} L${x - 52},${y} Z`);
const bulb = (x, y) => C(x, y, 18) + R(x - 9, y - 32, 18, 18) + line([[x - 9, y - 23], [x + 9, y - 23]], 3);
const box = (x, y, w = 150, h = 100) => R(x - w / 2, y - h / 2, w, h) + line([[x - w / 2, y - h / 2 + 22], [x + w / 2, y - h / 2 + 22]], 3) + R(x - 14, y - h / 2, 28, 40, { w: 3 });
const book = (x, y, w = 18, h = 70) => R(x, y - h, w, h, { w: 3 }) + line([[x, y - h + 14], [x + w, y - h + 14]], 2);
const shelf = (x, w = 190, rows = 3, full = true) => {
  let s = R(x, 180, w, 412);
  for (let i = 0; i < rows; i++) {
    const y = 180 + (412 / rows) * (i + 1);
    if (full) for (let k = 0; k < 6; k++) s += book(x + 14 + k * 24, y - 4, 20, 70 + ((k * 13 + i * 7) % 26));
    s += line([[x, y], [x + w, y]], 5);
  }
  return s;
};
const camera = (x, y) => R(x - 30, y - 20, 60, 42, { r: 6 }) + C(x, y + 1, 13) + R(x - 22, y - 30, 18, 10, { w: 3 });
const tower = (x, k = 1) => {
  const a = (dx, dy) => `${x + dx * k},${594 - dy * k}`;
  let s = P(`M${a(-44, 0)} L${a(-30, 330)} L${a(30, 330)} L${a(44, 0)} Z`);
  for (const y of [70, 140, 210, 280]) s += P(`M${a(-70 + y * 0.1, y - 6)} L${a(-46 + y * 0.06, y + 24)} L${a(46 - y * 0.06, y + 24)} L${a(70 - y * 0.1, y - 6)} Z`);
  return s + P(`M${a(-60, 330)} L${a(0, 390)} L${a(60, 330)} Z`) + line([[x, 594 - 390 * k], [x, 594 - 440 * k]], 5);
};
const cloud = (x, y) => P(`M${x - 50},${y} Q${x - 60},${y - 30} ${x - 24},${y - 28} Q${x},${y - 56} ${x + 24},${y - 28} Q${x + 60},${y - 28} ${x + 50},${y} Z`, '#fff', 3);
const plant = (x, y, flower = true, k = 1) => {
  const g = (a, b) => `${r1(x + a * k)},${r1(y + b * k)}`;
  let s = `<path d="M${g(0, -60)} L${g(0, -170)} M${g(0, -90)} Q${g(-30, -110)} ${g(-40, -150)} M${g(0, -90)} Q${g(30, -110)} ${g(40, -150)}" fill="none" stroke="#000" stroke-width="4"/>` + P(`M${g(0, -80)} Q${g(-50, -84)} ${g(-58, -112)} Q${g(-20, -116)} ${g(0, -80)} Z M${g(0, -80)} Q${g(50, -84)} ${g(58, -112)} Q${g(20, -116)} ${g(0, -80)} Z`);
  if (flower) for (const [a, b] of [[0, -182], [-42, -160], [42, -160]]) {
    for (let i = 0; i < 5; i++) s += C(r1(x + (a + 12 * Math.cos((i * 2 * Math.PI) / 5)) * k), r1(y + (b + 12 * Math.sin((i * 2 * Math.PI) / 5)) * k), r1(9 * k), '#fff', 3);
    s += C(r1(x + a * k), r1(y + b * k), r1(6 * k), '#000', 1);
  }
  return s + P(`M${g(-42, -60)} L${g(42, -60)} L${g(30, 0)} L${g(-30, 0)} Z`) + R(r1(x - 48 * k), r1(y - 72 * k), r1(96 * k), r1(16 * k));
};
const windowEl = (x, y, w = 200, h = 210) => R(x, y, w, h) + R(x + 12, y + 12, w - 24, h - 24, { w: 3 }) + line([[x + w / 2, y + 12], [x + w / 2, y + h - 12]]) + line([[x + 12, y + h / 2], [x + w - 12, y + h / 2]]) + R(x - 14, y + h, w + 28, 14);
// 물뿌리개. d: 주둥이 쪽
const can = (x, y, d, tilt = 0) => `<g transform="rotate(${tilt * d} ${x} ${y})">` + `<path d="M${x - 30 * d},${y - 18} Q${x - 70 * d},${y - 10} ${x - 30 * d},${y + 26}" fill="none" stroke="#000" stroke-width="7"/>` + P(`M${x + 24 * d},${y + 22} L${x + 76 * d},${y - 26} L${x + 84 * d},${y - 18} L${x + 26 * d},${y + 34} Z`) + P(`M${x + 70 * d},${y - 38} L${x + 96 * d},${y - 14} L${x + 84 * d},${y - 10} L${x + 70 * d},${y - 24} Z`) + R(x - 32, y - 24, 64, 60, { r: 4 }) + '</g>';
const counter = (x, w = 240) => R(x, 400, w, 192) + R(x - 12, 384, w + 24, 18);
const wheel = (x, y) => C(x, y, 78) + C(x, y, 68, '#fff', 2) + [0, 1, 2, 3].map((i) => line([[x - 68 * Math.cos((i * Math.PI) / 4), y - 68 * Math.sin((i * Math.PI) / 4)], [x + 68 * Math.cos((i * Math.PI) / 4), y + 68 * Math.sin((i * Math.PI) / 4)]], 1.5)).join('') + C(x, y, 7, '#000');
// 자전거. x: 가운데, d: 앞쪽
const bike = (x, d) => {
  const t = (a, b) => [x + a * d, b];
  return wheel(x - 110 * d, 514) + wheel(x + 110 * d, 514) + line([t(-110, 514), t(-50, 400), t(76, 400), t(0, 514), t(-110, 514)], 8, 'stroke-linejoin="round"') + line([t(-60, 372), t(0, 514)], 8) + line([t(110, 514), t(66, 350), t(34, 344)], 8, 'stroke-linejoin="round" stroke-linecap="round"') + P(`M${x - 92 * d},366 Q${x - 60 * d},352 ${x - 26 * d},368 L${x - 60 * d},380 Z`, '#000') + C(x, 514, 14);
};
const pump = (x, top) => R(x - 9, 500, 18, 84) + R(x - 34, 582, 68, 10) + line([[x, 500], [x, top]], 6) + R(x - 34, top - 12, 68, 13, { r: 5, f: '#000' });
const plate = (x, y, r = 36) => C(x, y, r) + C(x, y, r * 0.62, '#fff', 3);
const dish = (x, y, w = 56) => E(x, y, w, 12) + E(x, y - 2, w * 0.6, 6, '#fff', 3);
const sink = (x, w = 230) => R(x, 400, w, 192) + R(x - 10, 384, w + 20, 18) + line([[x + w / 2, 410], [x + w / 2, 590]], 3) + `<path d="M${x + w / 2},384 L${x + w / 2},310 Q${x + w / 2},280 ${x + w / 2 - 34},284 L${x + w / 2 - 34},304" fill="none" stroke="#000" stroke-width="12"/><path d="M${x + w / 2},384 L${x + w / 2},310 Q${x + w / 2},280 ${x + w / 2 - 34},284 L${x + w / 2 - 34},302" fill="none" stroke="#fff" stroke-width="5"/>`;
const stack = (x, y, n = 4) => Array.from({ length: n }, (_, i) => E(x, y - i * 11, 46, 9, '#fff', 3)).join('');
const table = (x, w = 260, y = 420) => R(x, y, w, 16) + R(x + 14, y + 16, 12, 592 - y - 16) + R(x + w - 26, y + 16, 12, 592 - y - 16);
const door = (x, d) => R(x, 60, 190, 532) + P(d > 0 ? `M${x},60 L${x - 110},100 L${x - 110},592 L${x},592 Z` : `M${x + 190},60 L${x + 300},100 L${x + 300},592 L${x + 190},592 Z`) + C(d > 0 ? x - 92 : x + 282, 350, 8, '#000');

const view = (inner, vb = [0, 0, 640, 640]) => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="${vb.join(' ')}"><rect x="-400" y="-400" width="1800" height="1800" fill="#fff"/>${inner}</svg>`;
const other = { m: 'f', f: 'm' };

// 전구: up이 의자 위에서 전구를 갈고, 다른 사람이 의자를 잡는다
const bulbChange = (who) => {
  const a = person({ who, x: 280, dir: 1, up: 138, hands: [null, [392, 4]] });
  const b = person({ who: other[who], x: 462, dir: -1, lean: -56, hip: 424, hands: [[342, 452], [346, 478]] });
  return view(floor() + lampCord(410, -30) + bulb(410, 0) + chair(280) + all(a) + b.body + b.armR + b.armL, [-10, -190, 800, 800]);
};
const carry = (who) => {
  const a = person({ who, x: 250, dir: 1, hands: [[222, 366], [332, 366]], feet: [[218, 582], [290, 582]] });
  const b = person({ who: other[who], x: 690, dir: -1, hands: [[602, 342], null] });
  return view(floor() + R(316, 46, 206, 548) + R(332, 62, 176, 530) + P('M508,62 L610,22 L610,632 L508,592 Z') + P('M528,96 L590,74 L590,300 L528,300 Z', '#fff', 3) + P('M528,340 L590,340 L590,580 L528,556 Z', '#fff', 3) + C(598, 330, 9, '#000') + a.body + a.armL + box(286, 336) + a.armR + b.armR + b.body + b.armL, [50, -50, 730, 730]);
};
const shoot = (who) => {
  const a = person({ who, x: 120, dir: 1, hands: [[176, 172], [222, 172]] });
  const b = person({ who: other[who], x: 470, dir: -1, hands: [[372, 168], null] });
  return view(floor() + cloud(300, 60) + tower(610, 1.12) + a.body + a.armL + camera(198, 160) + a.armR + all(b), [20, -40, 720, 720]);
};
const pumpBike = (who) => {
  const a = person({ who, x: 130, dir: 1, lean: 34, hip: 378, hands: [[176, 392], [232, 392]] });
  const b = person({ who: other[who], x: 470, dir: -1, hands: [[436, 350], [500, 356]] });
  return view(floor() + `<path d="M214,580 Q260,560 330,580" fill="none" stroke="#000" stroke-width="5"/>` + b.body + bike(420, 1) + b.armL + b.armR + a.body + pump(204, 396) + a.armL + a.armR, [20, -30, 680, 680]);
};
const wash = (who) => {
  const a = person({ who, x: 180, dir: 1, hands: [[246, 350], [282, 346]] });
  const b = person({ who: other[who], x: 500, dir: -1, hands: [[446, 300], [482, 318]] });
  return view(floor() + a.body + a.armL + sink(236, 190) + plate(268, 346, 30) + stack(390, 378) + a.armR + b.body + b.armR + plate(456, 300, 34) + P('M446,300 Q476,286 490,312 L494,368 Q472,360 452,372 Z', '#fff', 3) + b.armL, [10, -40, 680, 680]);
};
const give = (who) => {
  const a = person({ who, x: 90, dir: 1, hands: [[170, 330], [226, 316]] });
  const b = person({ who: other[who], x: 440, dir: -1, hands: [[352, 340], null] });
  return view(floor() + windowEl(520, 120, 190, 220) + table(520, 190, 440) + plant(620, 440) + a.body + a.armL + can(268, 324, 1) + a.armR + all(b), [0, -70, 740, 740]);
};

const S = {
  '01-1': bulbChange('f'),
  '01-2': view(
    floor() + lampCord(330, 60) + bulb(330, 90) + chairBack(330, 1) + (() => {
      const a = person({ who: 'm', x: 330, dir: 1, hip: 446, hands: [[360, 380], [420, 380]], feet: [[412, 582], [436, 582]] });
      const b = person({ who: 'f', x: 560, dir: -1, hands: [[520, 372], null] });
      return a.body + a.armL + a.armR + P('M352,350 L392,366 L432,350 L432,400 L392,416 L352,400 Z') + line([[392, 366], [392, 416]], 3) + all(b);
    })(),
    [60, -60, 680, 680],
  ),
  '01-3': bulbChange('m'),
  '01-4': view(
    floor() + R(190, 120, 190, 12) + [220, 285, 350].map((x) => R(x - 22, 70, 44, 50, { w: 3 }) + C(x, 98, 10, '#fff', 3)).join('') + (() => {
      const a = person({ who: 'f', x: 120, dir: 1, hands: [null, [226, 340]] });
      const b = person({ who: 'm', x: 440, dir: -1, hands: [[366, 340], [420, 372]] });
      return b.body + b.armR + counter(190, 290) + bulb(300, 366) + b.armL + a.armL + a.body + a.armR;
    })(),
    [10, -40, 680, 680],
  ),
  '02-1': carry('m'),
  '02-2': view(
    floor() + shelf(440, 170, 3) + (() => {
      const a = person({ who: 'f', x: 130, dir: 1, lean: 30, hip: 378, hands: [[180, 420], [232, 420]] });
      const b = person({ who: 'm', x: 350, dir: 1, hands: [[400, 300], [436, 290]] });
      return a.body + a.armL + box(226, 530, 170, 120) + book(200, 470, 60, 44) + a.armR + b.armL + b.body + book(420, 330, 20, 74) + b.armR;
    })(),
    [20, -40, 680, 680],
  ),
  '02-3': view(
    floor() + (() => {
      const a = person({ who: 'f', x: 160, dir: 1, hands: [[200, 366], [236, 380]] });
      const b = person({ who: 'm', x: 480, dir: -1, hands: [[404, 380], [440, 366]] });
      return R(250, 60, 140, 8) + a.body + a.armL + b.body + b.armR + box(320, 360, 220, 120) + a.armR + b.armL;
    })(),
    [0, -40, 680, 680],
  ).replace(R(250, 60, 140, 8), windowEl(250, 20, 140, 130)),
  '02-4': carry('f'),
  '03-1': view(
    floor() + cloud(160, 40) + tower(560, 1.0) + (() => {
      const a = person({ who: 'm', x: 190, dir: 1, });
      const b = person({ who: 'f', x: 330, dir: 1, hands: [null, [470, 200]] });
      return a.armL + a.body + b.armL + b.body + b.armR + a.armR;
    })(),
    [20, -60, 700, 700],
  ),
  '03-2': shoot('f'),
  '03-3': shoot('m'),
  '03-4': view(
    floor() + R(330, 90, 270, 220, { w: 8 }) + `<g transform="translate(253 76) scale(.36)">${tower(590, 0.9).replace(/stroke-width="\d+"/g, 'stroke-width="9"')}</g>` + (() => {
      const a = person({ who: 'm', x: 130, dir: 1 });
      const b = person({ who: 'f', x: 270, dir: 1, hands: [null, [372, 250]] });
      return all(a) + all(b);
    })(),
    [10, -40, 680, 680],
  ),
  '04-1': view(
    floor() + windowEl(450, 120, 200, 220) + table(450, 210, 440) + plant(555, 440) + (() => {
      const a = person({ who: 'f', x: 350, dir: 1, hands: [[400, 250], [432, 236]] });
      const b = person({ who: 'm', x: 130, dir: 1 });
      return all(b) + a.body + a.armL + can(440, 244, 1, 22) + [0, 1, 2].map((i) => line([[528 + i * 9, 290 + i * 4], [534 + i * 9, 330 + i * 6]], 3, 'stroke-dasharray="8 7"')).join('') + a.armR;
    })(),
    [10, -40, 700, 700],
  ),
  '04-2': view(
    floor() + windowEl(450, 120, 200, 220) + table(450, 210, 440) + (() => {
      const a = person({ who: 'm', x: 330, dir: 1, hands: [[352, 380], [420, 380]], feet: [[300, 582], [372, 582]] });
      const b = person({ who: 'f', x: 120, dir: 1 });
      return all(b) + a.body + a.armL + plant(388, 410, true, 0.9) + a.armR;
    })(),
    [10, -40, 700, 700],
  ),
  '04-3': view(
    floor() + R(190, 170, 240, 12) + plant(250, 170, true, 0.6) + plant(370, 170, true, 0.6) + (() => {
      const a = person({ who: 'm', x: 120, dir: 1, hands: [null, [222, 350]] });
      const b = person({ who: 'f', x: 500, dir: -1, hands: [[420, 350], null] });
      return b.body + b.armR + counter(200, 310) + plant(320, 384, true, 0.8) + b.armL + a.armL + a.body + a.armR + R(206, 338, 46, 26, { w: 3 });
    })(),
    [10, -60, 680, 680],
  ),
  '04-4': give('f'),
  '05-1': pumpBike('m'),
  '05-2': pumpBike('f'),
  '05-3': view(
    floor(-300, 1200) + (() => {
      const ride = (who, x) => {
        const p = person({ who, x: x - 56, dir: 1, hip: 350, lean: 24, hands: [[x + 34, 344], [x + 40, 346]], feet: [[x - 14, 534], [x + 20, 490]] });
        return p.armL + bike(x, 1) + p.body + p.armR;
      };
      return ride('f', 170) + ride('m', 560);
    })(),
    [-60, -130, 840, 840],
  ),
  '05-4': view(
    floor(-300, 1200) + (() => {
      const x = 480;
      const p = person({ who: 'f', x: x - 56, dir: 1, hip: 350, lean: 24, hands: [[x + 34, 344], [x + 40, 346]], feet: [[x - 14, 534], [x + 20, 490]] });
      const b = person({ who: 'm', x: 120, dir: 1, hands: [null, [214, 110]] });
      return p.armL + bike(x, 1) + p.body + p.armR + all(b);
    })(),
    [0, -80, 740, 740],
  ),
  '06-1': view(
    floor() + (() => {
      const a = person({ who: 'f', x: 120, dir: 1, hip: 446, hands: [[186, 380], [222, 372]], feet: [[190, 582], [214, 582]] });
      const b = person({ who: 'm', x: 530, dir: -1, hip: 446, hands: [[428, 372], [464, 380]], feet: [[436, 582], [460, 582]] });
      return chairBack(120, 1) + chairBack(530, -1) + a.body + b.body + table(200, 250, 430) + dish(258, 418, 40) + dish(392, 418, 40) + line([[222, 366], [262, 410]], 4) + line([[228, 364], [270, 408]], 4) + line([[428, 366], [388, 410]], 4) + line([[422, 364], [380, 408]], 4) + a.armL + a.armR + b.armR + b.armL;
    })(),
    [0, -20, 650, 650],
  ),
  '06-2': wash('f'),
  '06-3': view(
    floor() + (() => {
      const a = person({ who: 'm', x: 170, dir: 1, hands: [[222, 340], [290, 330]] });
      const b = person({ who: 'f', x: 560, dir: -1, hands: [[500, 366], [530, 372]] });
      const pot = R(250, 340, 100, 46, { r: 6 }) + R(350, 350, 44, 10, { w: 3 }) + line([[290, 334], [306, 352]], 6) + [270, 300, 330].map((x) => `<path d="M${x},316 q-12,-14 0,-28 q12,-14 0,-28" fill="none" stroke="#000" stroke-width="3"/>`).join('');
      return a.body + a.armL + R(236, 400, 170, 192) + R(228, 386, 186, 16) + R(256, 440, 130, 110, { w: 3 }) + pot + a.armR + b.body + table(450, 200, 420).replace(/x="450"/, 'x="450"') + dish(500, 408, 40) + b.armL + b.armR;
    })(),
    [20, -40, 680, 680],
  ),
  '06-4': wash('m'),
};

const out = process.argv[2];
if (!out) throw new Error('나갈 폴더를 적으세요');
mkdirSync(out, { recursive: true });
for (const [k, svg] of Object.entries(S)) writeFileSync(path.join(out, `t2-K6-${k}.svg`), svg);
console.log(Object.keys(S).length + '장');
