// 새 단원 파일을 단계 파일(data/lessons/)에 넣는다.
// 쓰는 법: node tools/add-lessons.mjs beginner2 파일1.json [파일2.json ...]
// 규칙을 어긴 단원이나 겹치는 id·단어가 하나라도 있으면 아무것도 바꾸지 않는다.
// 앞 단계(data/levels.json에서 이 단계보다 위에 있는 단계)에서 가르친 단어도 겹치면 안 된다.
// 파일 없이 단계 이름만 주면 그 단계 파일의 줄 모양만 다시 맞춘다.
// 단계 파일이 아직 없으면 새로 만든다. 그때는 data/levels.json의 그 단계에 "file"을 적고 sw.js의 목록에 더한다.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { lessonSetProblems, lessonText, wordsOf } from './lesson-rules.mjs';
import { readUnits } from './check-lesson.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [level, ...files] = process.argv.slice(2);
if (!level) {
  console.log('쓰는 법: node tools/add-lessons.mjs beginner2 파일1.json [파일2.json ...]');
  process.exit(1);
}
const levels = JSON.parse(readFileSync(path.join(root, 'data/levels.json'), 'utf8'));
const at = levels.findIndex((l) => l.id === level);
if (at < 0) {
  console.log(`data/levels.json에 "${level}" 단계가 없습니다. 있는 단계: ${levels.map((l) => l.id).join(', ')}`);
  process.exit(1);
}
const rel = levels[at].file || `lessons/${level}.json`;
const target = path.join(root, 'data', rel);
const isNew = !existsSync(target);
const lesson = isNew ? { id: level, units: [] } : JSON.parse(readFileSync(target, 'utf8'));
const known = new Map();
for (const lv of levels.slice(0, at)) {
  if (lv.file) wordsOf(JSON.parse(readFileSync(path.join(root, 'data', lv.file), 'utf8')).units, known);
}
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
problems.push(...lessonSetProblems(units, known));
if (problems.length) {
  console.log(`넣지 않았습니다. 문제 ${problems.length}개:`);
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
if (!units.length) {
  console.log('넣을 단원이 없습니다.');
  process.exit(1);
}
writeFileSync(target, lessonText({ ...lesson, units }));
console.log(`새 단원 ${fresh.length}개를 넣었습니다. 지금 ${level}: 단원 ${units.length}개, 확인 문제 ${units.reduce((n, u) => n + u.quiz.length, 0)}개`);
if (isNew || !levels[at].file)
  console.log(
    levels[at].lazy
      ? `새 단계 파일입니다. data/levels.json의 ${level}에 "file": "${rel}"을 적으세요. lazy 단계라 sw.js의 목록에는 넣지 않습니다(그 단계를 열 때 받음).`
      : `새 단계 파일입니다. data/levels.json의 ${level}에 "file": "${rel}"을 적고, sw.js의 목록에 'data/${rel}'을 더하세요.`,
  );
console.log('sw.js와 js/version.js의 VERSION을 올리고 node --test tests/ 를 실행하세요.');
