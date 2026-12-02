// 새로 쓴 단원 파일이 규칙을 지키는지 본다. 앱 파일은 바꾸지 않는다.
// 쓰는 법: node tools/check-lesson.mjs 파일1.json [파일2.json ...]
// 파일 하나에는 단원 하나({...}) 또는 단원 여러 개([...])가 들어 있다.
import { readFileSync } from 'node:fs';
import { lessonUnitProblems } from './lesson-rules.mjs';

export function readUnits(file) {
  const data = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  return Array.isArray(data) ? data : [data];
}

const files = process.argv.slice(2);
if (process.argv[1] && process.argv[1].endsWith('check-lesson.mjs')) {
  if (!files.length) {
    console.log('쓰는 법: node tools/check-lesson.mjs 파일1.json [파일2.json ...]');
    process.exit(1);
  }
  const problems = [];
  let n = 0;
  for (const f of files) {
    try {
      for (const u of readUnits(f)) {
        n++;
        problems.push(...lessonUnitProblems(u));
      }
    } catch (e) {
      problems.push(`${f}: 읽을 수 없음 (${e.message})`);
    }
  }
  if (problems.length) {
    console.log(`단원 ${n}개, 문제 ${problems.length}개:`);
    for (const p of problems) console.log(' - ' + p);
    process.exit(1);
  }
  console.log(`단원 ${n}개 통과`);
}
