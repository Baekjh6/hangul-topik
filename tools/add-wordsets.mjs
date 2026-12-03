// 새 낱말 모음 파일을 검사하고 data/wordsets.json에 넣는다.
// 검사만: node tools/add-wordsets.mjs --check 파일1.json [파일2.json ...]
// 넣기:   node tools/add-wordsets.mjs 파일1.json [파일2.json ...]
// 파일 하나에는 모음 하나({...}) 또는 여러 개([...])가 들어 있다.
// 규칙을 어긴 모음이나 겹치는 id가 하나라도 있으면 아무것도 바꾸지 않는다. 파일 없이 실행하면 줄 모양만 다시 맞춘다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { wordsetProblems, wordsetSetProblems } from './wordset-rules.mjs';
import { compactText } from './lesson-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'data/wordsets.json');
const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const files = args.filter((a) => !a.startsWith('--'));

const problems = [];
const fresh = [];
for (const f of files) {
  try {
    const data = JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
    fresh.push(...(Array.isArray(data) ? data : [data]));
  } catch (e) {
    problems.push(`${f}: 읽을 수 없음 (${e.message})`);
  }
}

if (checkOnly) {
  for (const w of fresh) problems.push(...wordsetProblems(w));
  if (problems.length) {
    console.log(`낱말 모음 ${fresh.length}개, 문제 ${problems.length}개:`);
    for (const p of problems) console.log(' - ' + p);
    process.exit(1);
  }
  console.log(`낱말 모음 ${fresh.length}개 통과`);
  process.exit(0);
}

const old = existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : [];
const all = [...old, ...fresh].sort((a, b) => String(a.id).localeCompare(String(b.id)));
problems.push(...wordsetSetProblems(all));
if (problems.length) {
  console.log(`넣지 않았습니다. 문제 ${problems.length}개:`);
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
writeFileSync(target, compactText(all));
console.log(`새 낱말 모음 ${fresh.length}개를 넣었습니다. 지금 낱말 모음 ${all.length}개`);
console.log('sw.js의 VERSION을 올리고 node --test tests/ 를 실행하세요.');
