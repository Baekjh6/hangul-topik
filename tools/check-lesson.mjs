// 새로 쓴 단원 파일이 규칙을 지키는지 본다. 앱 파일은 바꾸지 않는다.
// 쓰는 법: node tools/check-lesson.mjs 파일1.json [파일2.json ...]
// 파일 하나에는 단원 하나({...}) 또는 단원 여러 개([...])가 들어 있다.
// 앱에 이미 있는 다른 단원(모든 단계)이 가르치는 단어를 다시 가르치는지도 본다.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { lessonUnitProblems, wordsOf } from './lesson-rules.mjs';

export function readUnits(file) {
  const data = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  return Array.isArray(data) ? data : [data];
}

// 앱의 모든 단계가 가르치는 단어(단어 → 단원 id)
export function appWords() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const known = new Map();
  for (const lv of JSON.parse(readFileSync(path.join(root, 'data/levels.json'), 'utf8'))) {
    if (lv.file) wordsOf(JSON.parse(readFileSync(path.join(root, 'data', lv.file), 'utf8')).units, known);
  }
  return known;
}

const files = process.argv.slice(2);
if (process.argv[1] && process.argv[1].endsWith('check-lesson.mjs')) {
  if (!files.length) {
    console.log('쓰는 법: node tools/check-lesson.mjs 파일1.json [파일2.json ...]');
    process.exit(1);
  }
  const problems = [];
  const known = appWords();
  let n = 0;
  for (const f of files) {
    try {
      for (const u of readUnits(f)) {
        n++;
        problems.push(...lessonUnitProblems(u));
        for (const w of (u && u.vocab) || []) {
          const where = w && known.get(w.ko);
          if (where && where !== u.id) problems.push(`${u.id}: 단어 "${w.ko}"는 ${where}에서 이미 가르침`);
          else if (w) known.set(w.ko, u.id);
        }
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
