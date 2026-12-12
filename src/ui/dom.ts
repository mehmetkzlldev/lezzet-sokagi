// Arayüzün küçük DOM yardımcıları (ana arayüz ve paneller ortak kullanır).

export type El = HTMLElement;

/** Sistem ayarı: hareketi azalt */
export const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

const textCache = new WeakMap<Element, string>();
/** Yalnızca değişince yaz: gereksiz yerleşim hesabını önler */
export function setText(el: Element, v: string) {
  if (textCache.get(el) === v) return;
  textCache.set(el, v);
  el.textContent = v;
}

const CAT_HEX = ['#d9772b', '#f7f3ea', '#8e939a', '#2b2b2b', '#e8c9a0', '#b9a27a', '#3a3a40', '#6b4a2e', '#a7a7a7', '#c98b4f'];
export function catColor(id: number) {
  return CAT_HEX[id % CAT_HEX.length];
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, unknown> = {}, ...kids: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') e.innerHTML = String(v);
    else e.setAttribute(k, String(v));
  }
  for (const c of kids) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
