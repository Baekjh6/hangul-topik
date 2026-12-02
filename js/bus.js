// 화면을 다시 그리라고 알리는 신호.
export function rerender() {
  window.dispatchEvent(new Event('app:render'));
}
