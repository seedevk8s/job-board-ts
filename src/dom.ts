// dom.ts — 화면의 요소를 찾는다. 없으면 바로 멈춘다(null 을 파일마다 확인하지 않게).
export function getElement<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (el === null) {
    throw new Error(`요소가 없습니다 — ${selector}`);
  }
  return el;
}
