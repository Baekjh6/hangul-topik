// 작은 화면 그리기 도구: 요소 만들기, 아이콘, 알림, 확인 창.

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) append(el, k);
    else el.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
}

// 요소에 자식을 붙인다. 빈 값(null, false)은 건너뛰고 배열은 펼친다.
export function add(el, ...kids) {
  append(el, kids);
  return el;
}

export function clear(el) {
  el.replaceChildren();
  return el;
}

const PATHS = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  book: 'M5 4h13a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6',
  talk: 'M4 5h16v11H10l-5 4v-4H4z',
  exam: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
  back: 'M15 5l-7 7 7 7',
  check: 'M5 12.5l4.5 4.5L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  play: 'M8 5l11 7-11 7z',
  sheet: 'M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  share: 'M12 15V3M7 8l5-5 5 5M5 12v8h14v-8',
};

export function icon(name, cls = '') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'ic ' + cls);
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', PATHS[name] || '');
  s.append(p);
  return s;
}

let toastTimer = 0;
export function toast(msg, subMsg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = h('div', { class: 'toast', role: 'status' });
    document.body.append(t);
  }
  add(clear(t), h('span', null, msg), subMsg ? h('span', { class: 'toast-sub' }, subMsg) : null);
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
}

// 버튼 여러 개가 있는 확인 창. 누른 버튼의 value를 돌려준다(닫으면 null).
export function ask({ title, body, buttons }) {
  return new Promise((resolve) => {
    const dlg = h('dialog', { class: 'ask' });
    const done = (v) => {
      dlg.close();
      dlg.remove();
      resolve(v);
    };
    add(
      dlg,
      h('h2', null, title),
      body ? h('div', { class: 'ask-body' }, body) : null,
      h(
        'div',
        { class: 'ask-btns' },
        buttons.map((b) =>
          h('button', { type: 'button', class: 'btn ' + (b.kind || ''), onclick: () => done(b.value) }, b.label),
        ),
      ),
    );
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      done(null);
    });
    document.body.append(dlg);
    if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute('open', '');
  });
}

export function mmss(sec) {
  const s = Math.max(0, Math.round(sec));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

export function dateText(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
