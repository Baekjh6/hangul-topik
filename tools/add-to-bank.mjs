// 새 문제 묶음 파일을 문제 은행(data/topik/)에 넣는다.
// 쓰는 법: node tools/add-to-bank.mjs 파일1.json [파일2.json ...]
// 규칙을 어긴 묶음이나 겹치는 id가 하나라도 있으면 아무것도 바꾸지 않는다.
// 인수 없이 실행하면 은행 파일의 줄 모양만 다시 맞춘다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { setProblems, summary, LANGS } from './bank-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (p) => path.join(root, p);
const FILES = { L: 'data/topik/topik1-listening.json', R: 'data/topik/topik1-reading.json', H: 'data/topik/topik2-reading.json', K: 'data/topik/topik2-listening.json' };
const blueprint = JSON.parse(readFileSync(at('data/topik/blueprint.json'), 'utf8'));
const J = JSON.stringify;

// 은행 파일의 줄 모양: 대본 한 줄, 보기 한 줄, 단어 한 줄씩. 사람이 읽고 고치기 쉽게 둔다.
const langs = (o) => LANGS.map((l) => `${J(l)}: ${J(o[l])}`);
function unitText(u) {
  const out = ['  {', `    "id": ${J(u.id)},`, `    "type": ${J(u.type)},`];
  if (u.script) {
    out.push('    "script": [');
    u.script.forEach((l, i) => out.push(`      {"s": ${J(l.s)}, "t": ${J(l.t)}}${i < u.script.length - 1 ? ',' : ''}`));
    out.push('    ],');
    if (u.charts) out.push('    "charts": [', u.charts.map((c) => '      ' + J(c)).join(',\n'), '    ],');
  } else {
    out.push(`    "passage": ${J(u.passage)},`, `    "box": ${J(u.box)},`);
    if (u.chart) out.push(`    "chart": ${J(u.chart)},`);
  }
  out.push('    "questions": [');
  u.questions.forEach((q, i) => {
    out.push(
      '      {',
      `        "q": ${J(q.q)},`,
      `        "options": [${q.options.map((o) => J(o)).join(', ')}],`,
      `        "answer": ${q.answer},`,
      '        "exp": {',
      langs(q.exp)
        .map((x) => '          ' + x)
        .join(',\n'),
      '        }',
      '      }' + (i < u.questions.length - 1 ? ',' : ''),
    );
  });
  out.push('    ],', '    "vocab": [');
  u.vocab.forEach((v, i) => out.push(`      {${langs(v).join(', ')}}${i < u.vocab.length - 1 ? ',' : ''}`));
  out.push('    ]', '  }');
  return out.join('\n');
}
export const bankText = (units) => '[\n' + units.map(unitText).join(',\n') + '\n]\n';

const order = [...new Set([...blueprint.sections.flatMap((s) => s.groups.map((g) => g.type)), ...blueprint.topik2.groups.map((g) => g.type), ...blueprint.topik2listening.groups.map((g) => g.type)])];
const num = (id) => Number(id.split('-').pop());
const sortUnits = (a, b) => order.indexOf(a.type) - order.indexOf(b.type) || num(a.id) - num(b.id);

const files = process.argv.slice(2);
const readBank = (k) => (existsSync(at(FILES[k])) ? JSON.parse(readFileSync(at(FILES[k]), 'utf8')) : []);
const bank = { L: readBank('L'), R: readBank('R'), H: readBank('H'), K: readBank('K') };
const fresh = [];
const problems = [];
for (const f of files) {
  try {
    const data = JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
    if (Array.isArray(data)) fresh.push(...data);
    else problems.push(`${f}: 맨 바깥이 배열([...])이 아님`);
  } catch (e) {
    problems.push(`${f}: 읽을 수 없음 (${e.message})`);
  }
}
const all = [...bank.L, ...bank.R, ...bank.H, ...bank.K, ...fresh];
problems.push(...setProblems(all, blueprint));
if (problems.length) {
  console.log(`넣지 않았습니다. 문제 ${problems.length}개:`);
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
for (const k of ['L', 'R', 'H', 'K']) {
  const units = all.filter((u) => u.type[0] === k).sort(sortUnits);
  writeFileSync(at(FILES[k]), bankText(units));
}
console.log(`새 묶음 ${fresh.length}개를 넣었습니다. 지금 은행: ${J(summary(all))}`);
console.log('sw.js의 VERSION을 올리고 node --test tests/ 를 실행하세요.');
