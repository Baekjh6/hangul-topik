// 새로 쓴 문제 묶음 파일을 앱에 넣기 전에 검사한다.
// 쓰는 법: node tools/check-batch.mjs 파일1.json [파일2.json ...] [--ids=t1-L1-05,t1-L1-06]
// 파일마다 묶음 배열([...])이 들어 있어야 한다. 문제가 없으면 "통과"를 찍고 0으로 끝난다.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { setProblems, summary } from './bank-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const blueprint = JSON.parse(readFileSync(path.join(root, 'data/topik/blueprint.json'), 'utf8'));

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith('--'));
const idsArg = args.find((a) => a.startsWith('--ids='));
if (!files.length) {
  console.error('검사할 파일을 적어 주세요.');
  process.exit(2);
}

const units = [];
const problems = [];
for (const f of files) {
  try {
    const data = JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
    if (!Array.isArray(data)) problems.push(`${f}: 맨 바깥이 배열([...])이 아님`);
    else units.push(...data);
  } catch (e) {
    problems.push(`${f}: 읽을 수 없음 (${e.message})`);
  }
}
problems.push(...setProblems(units, blueprint));

if (idsArg) {
  const want = idsArg.slice(6).split(',').filter(Boolean);
  const got = units.map((u) => u.id);
  for (const id of want) if (!got.includes(id)) problems.push('빠진 묶음: ' + id);
  for (const id of got) if (!want.includes(id)) problems.push('맡지 않은 묶음: ' + id);
}

console.log(JSON.stringify(summary(units)));
if (problems.length) {
  console.log(`문제 ${problems.length}개:`);
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
console.log('통과');
