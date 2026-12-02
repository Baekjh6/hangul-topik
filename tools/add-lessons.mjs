// 새 단원 파일을 단계 파일(data/lessons/)에 넣는다.
// 쓰는 법: node tools/add-lessons.mjs beginner1 파일1.json [파일2.json ...]
// 규칙을 어긴 단원이나 겹치는 id·단어가 하나라도 있으면 아무것도 바꾸지 않는다.
// 파일 없이 단계 이름만 주면 그 단계 파일의 줄 모양만 다시 맞춘다.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { lessonSetProblems, lessonText } from './lesson-rules.mjs';
import { readUnits } from './check-lesson.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [level, ...files] = process.argv.slice(2);
if (!level) {
  console.log('쓰는 법: node tools/add-lessons.mjs beginner1 파일1.json [파일2.json ...]');
  process.exit(1);
}
const target = path.join(root, 'data/lessons', level + '.json');
const lesson = JSON.parse(readFileSync(target, 'utf8'));
const problems = [];
const fresh = [];
for (const f of files) {
  try {
    fresh.push(...readUnits(f));
  } catch (e) {
    problems.push(`${f}: 읽을 수 없음 (${e.message})`);
  }
}
const units = [...lesson.units, ...fresh].sort((a, b) => String(a.id).localeCompare(String(b.id)));
problems.push(...lessonSetProblems(units));
if (problems.length) {
  console.log(`넣지 않았습니다. 문제 ${problems.length}개:`);
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
writeFileSync(target, lessonText({ ...lesson, units }));
console.log(`새 단원 ${fresh.length}개를 넣었습니다. 지금 ${level}: 단원 ${units.length}개, 확인 문제 ${units.reduce((n, u) => n + u.quiz.length, 0)}개`);
console.log('sw.js의 VERSION을 올리고 node --test tests/ 를 실행하세요.');
