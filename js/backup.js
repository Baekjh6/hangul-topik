// 기록 내보내기 / 불러오기 (파일 하나). 폰을 바꾸거나 폰과 노트북의 기록을 맞출 때 쓴다.
import { h, ask, toast } from './ui.js';
import { ko, sub, bi, setLang } from './i18n.js';
import * as store from './store.js';
import * as tts from './tts.js';
import { rerender } from './bus.js';

export function exportFile() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const url = URL.createObjectURL(new Blob([store.exportJson()], { type: 'application/json' }));
  const a = h('a', { href: url, download: `hangul-topik-backup-${stamp}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// 숨은 파일 입력 칸을 만든다. 버튼에서 input.click()으로 연다.
// 이 기기에 기록이 없으면 그대로 넣고, 있으면 합칠지 바꿀지 묻는다.
export function importInput({ onDone } = {}) {
  const input = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    let incoming;
    try {
      incoming = store.parseImport(await file.text());
    } catch {
      toast(ko('set.import.bad'), sub('set.import.bad'));
      return;
    }
    let mode = 'replace';
    if (store.get().profile) {
      mode = await ask({
        title: ko('set.import.q'),
        body: h('p', null, sub('set.import.q')),
        buttons: [
          { label: bi('set.import.merge'), value: 'merge', kind: 'primary' },
          { label: bi('set.import.replace'), value: 'replace', kind: 'danger' },
          { label: bi('cancel'), value: null },
        ],
      });
      if (!mode) return;
    }
    store.applyImport(incoming, mode);
    setLang(store.get().settings.lang);
    tts.setRate(store.get().settings.rate);
    tts.setVoice(store.get().settings.voice);
    toast(ko('set.import.ok'), sub('set.import.ok'));
    if (onDone) onDone();
    else rerender();
  });
  return input;
}
