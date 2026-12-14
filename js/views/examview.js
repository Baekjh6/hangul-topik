// 모의시험: 실제 시험처럼 시간 제한이 있고, 제출하기 전에는 정답을 보여 주지 않는다.
import { h, add, clear, icon, ask, toast, mmss, dateText } from '../ui.js';
import { bi, ko, sub } from '../i18n.js';
import * as store from '../store.js';
import * as tts from '../tts.js';
import { D, getUnit, isListening, picsOf, blueprintOf } from '../data.js';
import { questionHead, passageEl, optionsEl, explainEl, listenEl, recordAnswer, pageHead } from '../components.js';
import { buildExam, grade } from '../exam.js';
import { paperSection, listenRunner } from '../paper.js';
import { rerender } from '../bus.js';
import { examPlan, examHref, topikHome } from './topik.js';

const LISTEN_LIMIT = 2;
const MARK = ['①', '②', '③', '④'];

function flat(exam) {
  return exam.sections.flatMap((s) => s.items.map((it) => ({ ...it, sec: s.id })));
}

function rules(examId) {
  const plan = examPlan(examId);
  const choose = (mode) => {
    store.update((s) => {
      s.settings[examId === 'topik2' ? 'examMode2' : 'examMode'] = mode;
    });
    rerender();
  };
  const start = () => {
    // 최근 세 번의 시험에 나온 묶음은 뒤로 미뤄서, 은행을 한 바퀴 돌 때까지 되도록 새 문제가 나오게 한다.
    const avoid = new Set(
      store
        .get()
        .exams.filter((e) => (e.examId || 'topik1') === examId)
        .slice(-3)
        .flatMap((e) => flat(e).map((it) => it.unitId)),
    );
    const exam = buildExam({ blueprint: plan.blueprint, bank: plan.bank, mode: plan.mode, only: plan.only, avoid });
    const now = Date.now();
    store.update((s) => {
      s.active = { ...exam, id: 'e' + now.toString(36), startedAt: now, deadline: now + exam.minutes * 60000, answers: {}, plays: {}, idx: 0 };
    });
    rerender();
  };
  const el = h(
    'div',
    { class: 'page rules' },
    pageHead(bi('exam.rules.title'), '#/topik'),
    h(
      'div',
      { class: 'mock-card' },
      h('div', { class: 'mock-top' }, h('h2', null, plan.blueprint.title + ' ', ko('topik.mock')), h('span', { class: 'tag seal' }, ko('topik.' + plan.mode))),
      plan.modes.length > 1
        ? h(
            'div',
            { class: 'seg', role: 'group', 'aria-label': ko('exam.choose') },
            plan.modes.map((m) =>
              h(
                'button',
                { type: 'button', class: 'seg-btn' + (m.mode === plan.mode ? ' on' : ''), 'aria-pressed': String(m.mode === plan.mode), onclick: () => choose(m.mode) },
                bi('topik.' + m.mode),
              ),
            ),
          )
        : null,
      h('p', { class: 'mock-info' }, ko('topik.info', { n: plan.count, m: plan.minutes })),
      h(
        'ul',
        { class: 'rule-list' },
        ['exam.rule1', 'exam.rule2', plan.readingOnly ? 'topik.readingOnly' : 'exam.rule3', 'exam.rule4'].map((k) => h('li', null, bi(k))),
      ),
      h('p', { class: 'note' }, bi(noteKey(examId, plan.mode))),
      h('button', { class: 'btn primary big', type: 'button', onclick: start }, bi('exam.begin')),
    ),
  );
  return { el, nav: 'topik' };
}

// 결과 아래 안내 글: TOPIK II는 쓰기가 없어 급수를 내지 않는다는 말이 들어간다.
function noteKey(examId, mode) {
  return (examId === 'topik2' ? 'topik2.' : 'topik.') + (mode === 'full' ? 'fullNote' : 'miniNote');
}

// #/exam → TOPIK I, #/exam/2 → TOPIK II. 풀던 시험이 있으면 종류와 상관없이 그것을 이어서 푼다.
export function examView(which) {
  const a = store.get().active;
  if (!a) return rules(which === '2' ? 'topik2' : 'topik1');
  const bp = blueprintOf(a.examId || 'topik1');
  const items = flat(a);
  let idx = Math.min(Math.max(0, a.idx || 0), items.length - 1);
  let ended = false;
  let paper = null; // 시험지 모양일 때 지금 펼친 영역 { sec, byQid, holders, runner }
  const asPaper = () => store.get().settings.examLook !== 'one';

  const timerEl = h('span', { class: 'timer', role: 'timer' });
  const secEl = h('span', { class: 'exam-sec' });
  const main = h('div', { class: 'exam-main' });
  const omr = h('aside', { class: 'omr', 'aria-label': ko('exam.sheet') });
  const sheetBtn = h('button', { class: 'btn sheet-btn', type: 'button', onclick: openSheet }, icon('sheet'), h('span', null, ko('exam.sheet')));

  // 폰에서는 답안지가 아래에서 올라온다. 열릴 때 지금 푸는 번호가 보이게 다시 맞춘다.
  function openSheet() {
    root.classList.toggle('sheet-open');
    requestAnimationFrame(paintOmr);
  }
  function setAnswer(qid, n) {
    if (ended) return;
    a.answers[qid] = n;
    store.save();
    paintOmr();
    if (paper) paper.byQid.get(qid)?.paint(n);
    else paintQuestion(false);
  }
  function go(i) {
    if (i < 0 || i >= items.length) return;
    idx = i;
    a.idx = i;
    store.save();
    root.classList.remove('sheet-open');
    if (paper && paper.sec === items[i].sec) {
      // 같은 시험지 안에서는 듣기를 끊지 않고 그 번호로 옮겨 간다.
      paper.byQid.get(items[i].qid).scrollIntoView({ block: 'start' });
      paintOmr();
      return;
    }
    if (paper) paper.runner.stop();
    tts.stop();
    paintQuestion(true);
    paintOmr();
  }

  // 시험지 모양: 지금 영역의 문제를 한 장에 이어서 보여 준다.
  function paintPaper(scroll) {
    const sec = a.sections.find((s) => s.id === items[idx].sec);
    const holders = new Map();
    const left = (uid) => LISTEN_LIMIT - (a.plays[uid] || 0);
    const fresh = (uid) => {
      const box = holders.get(uid);
      if (!box) return;
      clear(box);
      box.append(
        listenEl(getUnit(uid), {
          limit: LISTEN_LIMIT,
          used: a.plays[uid] || 0,
          onPlay: (c) => {
            a.plays[uid] = c;
            store.save();
            runner.stop();
            for (const k of holders.keys()) if (k !== uid) fresh(k);
          },
        }),
      );
    };
    const runBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => (runner.on ? runner.stop() : (holders.forEach((_, k) => fresh(k)), runner.start())) });
    const runInfo = h('span', { class: 'run-now', 'aria-live': 'polite' });
    const paintRun = (now) => {
      clear(runBtn);
      add(runBtn, now ? null : icon('play'), h('span', null, ko(now ? 'paper.pause' : 'paper.run')));
      runInfo.textContent = now ? ko('paper.now', { n: now.no }) : '';
    };
    const runner = listenRunner(sec.items, {
      left,
      onPlay: (uid) => {
        a.plays[uid] = (a.plays[uid] || 0) + 1;
        store.save();
        fresh(uid);
      },
      onState: (now) => {
        paintRun(now);
        main.querySelectorAll('.p-listen.on').forEach((x) => x.classList.remove('on'));
        if (!now) return;
        holders.get(now.unitId)?.classList.add('on');
        const i = items.findIndex((x) => x.unitId === now.unitId);
        if (i !== idx && items[idx].unitId !== now.unitId) {
          idx = i;
          a.idx = i;
          paintOmr();
          paper.byQid.get(items[i].qid).scrollIntoView({ block: 'center' });
        }
      },
    });
    const made = paperSection(bp.title, sec, {
      answers: a.answers,
      onChoose: (qid, n) => {
        if (ended) return;
        idx = items.findIndex((x) => x.qid === qid);
        a.idx = idx;
        setAnswer(qid, n);
      },
      listen: (unit) => {
        if (!isListening(unit)) return null;
        const box = h('div', { class: 'p-listen' });
        holders.set(unit.id, box);
        fresh(unit.id);
        return box;
      },
    });
    paper = { sec: sec.id, byQid: made.byQid, runner };
    secEl.textContent = ko('topik.' + sec.id);
    const at = a.sections.indexOf(sec);
    const jump = (s) => h('button', { class: 'btn', type: 'button', onclick: () => go(items.findIndex((x) => x.sec === s.id)) }, ko('paper.sec', { s: ko('topik.' + s.id) }));
    paintRun(null);
    clear(main);
    add(
      main,
      runner.has ? h('div', { class: 'run-bar' }, runBtn, runInfo, h('p', { class: 'desc' }, bi('paper.run.d'))) : null,
      made.el,
      h(
        'div',
        { class: 'exam-nav' },
        a.sections[at - 1] ? jump(a.sections[at - 1]) : null,
        a.sections[at + 1] ? jump(a.sections[at + 1]) : h('button', { class: 'btn primary', type: 'button', onclick: () => submit(false) }, ko('exam.submit')),
      ),
    );
    if (scroll) {
      if (items[idx].qid === sec.items[0].qid) window.scrollTo(0, 0);
      else requestAnimationFrame(() => made.byQid.get(items[idx].qid).scrollIntoView({ block: 'start' }));
    }
  }

  function changeLook() {
    const next = asPaper() ? 'one' : 'paper';
    store.update((s) => {
      s.settings.examLook = next;
    });
    if (paper) paper.runner.stop();
    tts.stop();
    paintLook();
    paintQuestion(true);
  }
  function paintLook() {
    lookBtn.textContent = ko(asPaper() ? 'paper.one' : 'paper.view');
    main.classList.toggle('as-paper', asPaper());
  }

  function paintQuestion(scroll) {
    paper = null;
    if (asPaper()) return paintPaper(scroll);
    const it = items[idx];
    const unit = getUnit(it.unitId);
    const q = unit.questions[it.qi];
    const same = items.filter((x) => x.unitId === it.unitId);
    const isSet = same.length > 1;
    const listen = isListening(unit)
      ? listenEl(unit, {
          limit: LISTEN_LIMIT,
          used: a.plays[unit.id] || 0,
          onPlay: (c) => {
            a.plays[unit.id] = c;
            store.save();
          },
        })
      : null;
    secEl.textContent = ko('topik.' + it.sec);
    clear(main);
    add(
      main,
      isSet ? h('p', { class: 'set-range' }, `[${same[0].no}~${same[same.length - 1].no}]`) : null,
      isSet ? listen : null,
      isSet ? passageEl(unit) : null,
      questionHead(unit, it.qi, { no: it.no, pts: it.pts, exam: true }),
      isSet ? null : listen,
      isSet ? null : passageEl(unit),
      optionsEl(q, { chosen: a.answers[it.qid], reveal: false, onChoose: (n) => setAnswer(it.qid, n), pics: picsOf(unit) }),
      h(
        'div',
        { class: 'exam-nav' },
        h('button', { class: 'btn', type: 'button', disabled: idx === 0 ? true : null, onclick: () => go(idx - 1) }, ko('exam.prev')),
        h('span', { class: 'exam-pos' }, `${idx + 1} / ${items.length}`),
        idx === items.length - 1
          ? h('button', { class: 'btn primary', type: 'button', onclick: () => submit(false) }, ko('exam.submit'))
          : h('button', { class: 'btn primary', type: 'button', onclick: () => go(idx + 1) }, ko('exam.next')),
      ),
    );
    if (scroll) window.scrollTo(0, 0);
  }

  function paintOmr() {
    const keep = omr.scrollTop;
    clear(omr);
    omr.append(h('div', { class: 'omr-title' }, ko('exam.sheet'), h('button', { class: 'omr-close', type: 'button', 'aria-label': ko('cancel'), onclick: () => root.classList.remove('sheet-open') }, icon('x'))));
    for (const sec of a.sections) {
      omr.append(h('div', { class: 'omr-sec' }, ko('topik.' + sec.id)));
      const grid = h('div', { class: 'omr-grid' });
      for (const it of sec.items) {
        const i = items.findIndex((x) => x.qid === it.qid);
        grid.append(
          h(
            'div',
            { class: 'omr-row' + (i === idx ? ' cur' : '') },
            h('button', { class: 'omr-no', type: 'button', onclick: () => go(i) }, it.no),
            [1, 2, 3, 4].map((n) =>
              h(
                'button',
                {
                  class: 'omr-b' + (a.answers[it.qid] === n ? ' on' : ''),
                  type: 'button',
                  'aria-label': `${it.no}번 ${n}`,
                  'aria-pressed': a.answers[it.qid] === n ? 'true' : 'false',
                  onclick: () => {
                    idx = i;
                    a.idx = i;
                    setAnswer(it.qid, n);
                  },
                },
                n,
              ),
            ),
          ),
        );
      }
      omr.append(grid);
    }
    // 답안지가 길면(70문항) 지금 푸는 번호가 보이는 곳으로 맞춘다.
    omr.scrollTop = keep;
    const cur = omr.querySelector('.omr-row.cur');
    if (cur && omr.scrollHeight > omr.clientHeight) {
      const box = omr.getBoundingClientRect();
      const r = cur.getBoundingClientRect();
      if (r.top < box.top + 48 || r.bottom > box.bottom - 8) omr.scrollTop += r.top - box.top - omr.clientHeight / 2;
    }
  }

  function closeDialogs() {
    document.querySelectorAll('dialog.ask').forEach((d) => {
      d.close();
      d.remove();
    });
  }

  function finish(auto) {
    if (ended) return;
    ended = true;
    clearInterval(timer);
    if (paper) paper.runner.stop();
    tts.stop();
    closeDialogs();
    const res = grade(a, a.answers, getUnit, bp);
    let wordsAdded = 0;
    for (const it of items) {
      const r = recordAnswer(getUnit(it.unitId), it.qi, a.answers[it.qid] ?? null, 'exam');
      wordsAdded += r.added;
    }
    const rec = {
      id: a.id,
      at: Date.now(),
      examId: a.examId,
      mode: a.mode,
      minutes: a.minutes,
      usedSec: Math.round((Date.now() - a.startedAt) / 1000),
      sections: a.sections,
      answers: a.answers,
      result: res,
      auto: !!auto,
      wordsAdded,
    };
    store.update((s) => {
      s.exams.push(rec);
      s.active = null;
    });
    if (auto) toast(ko('exam.timeup'), sub('exam.timeup'));
    location.hash = '#/result/' + rec.id;
  }

  async function submit(auto) {
    if (auto) return finish(true);
    const left = items.filter((it) => a.answers[it.qid] == null).length;
    const ok = await ask({
      title: ko('exam.submit.q'),
      body: [h('p', null, sub('exam.submit.q')), left ? h('p', { class: 'warn-text' }, bi('exam.submit.left', { n: left })) : null],
      buttons: [
        { label: bi('exam.submit'), value: true, kind: 'primary' },
        { label: bi('cancel'), value: false },
      ],
    });
    if (ok) finish(false);
  }

  async function quit() {
    const ok = await ask({
      title: ko('exam.quit.q'),
      body: h('p', null, sub('exam.quit.q')),
      buttons: [
        { label: bi('exam.quit'), value: true, kind: 'danger' },
        { label: bi('cancel'), value: false },
      ],
    });
    if (!ok) return;
    ended = true;
    clearInterval(timer);
    if (paper) paper.runner.stop();
    tts.stop();
    store.update((s) => {
      s.active = null;
    });
    location.hash = '#/topik';
  }

  function tick() {
    const remain = (a.deadline - Date.now()) / 1000;
    timerEl.textContent = mmss(remain);
    timerEl.classList.toggle('low', remain < 60);
    if (remain <= 0) finish(true);
  }

  const lookBtn = h('button', { class: 'btn', type: 'button', onclick: changeLook });
  const root = h(
    'div',
    { class: 'exam' },
    h(
      'header',
      { class: 'exam-bar' },
      h('div', { class: 'exam-title' }, h('b', null, bp.title), secEl, a.mode === 'mini' ? h('span', { class: 'tag seal' }, ko('topik.mini')) : null),
      h('div', { class: 'exam-time' }, icon('clock'), timerEl),
      h('div', { class: 'exam-actions' }, sheetBtn, lookBtn, h('button', { class: 'btn', type: 'button', onclick: quit }, ko('exam.quit')), h('button', { class: 'btn primary', type: 'button', onclick: () => submit(false) }, ko('exam.submit'))),
    ),
    h('div', { class: 'exam-body' }, main, omr),
  );

  paintLook();
  paintQuestion(idx > 0 && asPaper());
  paintOmr();
  // 이어서 풀 때: 화면에 붙은 뒤에 답안지를 지금 번호 자리로 맞춘다.
  requestAnimationFrame(paintOmr);
  const timer = setInterval(tick, 500);
  tick();

  return {
    el: root,
    bare: true,
    onKey: (e) => {
      if (ended || document.querySelector('dialog.ask')) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) {
        setAnswer(items[idx].qid, n);
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        go(idx + 1);
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        go(idx - 1);
        e.preventDefault();
      }
    },
    cleanup: () => {
      clearInterval(timer);
      if (paper) paper.runner.stop();
      tts.stop();
      closeDialogs();
    },
  };
}

// 시험 결과: 점수, 예상 급수, 문항별 정답과 해설
export function resultView(id) {
  const rec = store.get().exams.find((e) => e.id === id);
  if (!rec) return topikHome();
  const res = rec.result;
  const examId = rec.examId || 'topik1';
  const items = flat(rec);
  const gradeText = res.grade == null ? null : res.grade > 0 ? ko('result.grade.n', { n: res.grade }) : ko('result.grade.0');

  const el = h(
    'div',
    { class: 'page result' },
    pageHead(bi('result.title'), '#/topik'),
    h(
      'section',
      { class: 'score-sheet' },
      h('p', { class: 'score-date' }, dateText(rec.at), ' ', h('span', { class: 'tag seal' }, blueprintOf(examId).title + ' ' + ko(rec.mode === 'full' ? 'topik.full' : 'topik.mini'))),
      h('p', { class: 'score-label' }, bi(rec.mode === 'full' ? 'result.scoreFull' : 'result.score'), h('span', { class: 'tag' }, ko('result.ref'))),
      h('p', { class: 'score-big' }, h('b', null, res.converted), h('span', null, ' / ' + res.outOf)),
      gradeText ? h('p', { class: 'score-grade' }, bi('result.grade'), h('b', null, gradeText), h('span', { class: 'tag' }, ko('result.ref'))) : null,
      h(
        'div',
        { class: 'score-secs' },
        res.sections.map((s) => h('div', { class: 'score-sec' }, bi('topik.' + s.id), h('b', null, `${s.converted} / ${s.outOf}`), h('span', null, `${s.correct} / ${s.count}`))),
      ),
      h('p', { class: 'desc' }, bi('result.correct', { n: res.count, c: res.correct })),
      h('p', { class: 'note' }, bi(noteKey(examId, rec.mode))),
      res.wrong.length ? h('p', { class: 'note' }, bi('result.saved', { n: res.wrong.length, w: rec.wordsAdded || 0 })) : null,
      h('div', { class: 'btn-row' }, h('a', { class: 'btn', href: '#/me/wrong' }, bi('result.toWrong')), h('a', { class: 'btn primary', href: examHref(examId) }, bi('result.again'))),
    ),
    h('h2', null, bi('result.review')),
    h(
      'div',
      { class: 'review-list' },
      items.map((it) => {
        const unit = getUnit(it.unitId);
        if (!unit) return null;
        const q = unit.questions[it.qi];
        const chosen = rec.answers[it.qid] ?? null;
        const ok = chosen === q.answer;
        return h(
          'details',
          { class: 'review-item ' + (ok ? 'ok' : 'no') },
          h(
            'summary',
            null,
            h('span', { class: 'rv-no' }, it.no),
            icon(ok ? 'check' : 'x'),
            h('span', { class: 'rv-ans' }, `${ko('result.yours')} ${chosen ? MARK[chosen - 1] : ko('result.none')}`, ok ? '' : `   ${ko('result.answer')} ${MARK[q.answer - 1]}`),
            h('span', { class: 'rv-pts' }, it.pts + '점'),
          ),
          h('div', { class: 'review-body' }, questionHead(unit, it.qi, { no: it.no }), passageEl(unit), optionsEl(q, { chosen, reveal: true, pics: picsOf(unit) }), explainEl(unit, q, { chosen })),
        );
      }),
    ),
  );
  return { el, nav: 'topik' };
}
