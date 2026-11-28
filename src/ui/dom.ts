type Hijo = Node | string | null | undefined | false;

/** Crea elementos sin innerHTML (los textos vienen de datos, así evitamos inyecciones). */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | ((e: Event) => void)> = {},
  ...hijos: Hijo[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false) el.setAttribute(k, v);
  }
  for (const hijo of hijos) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    el.append(typeof hijo === 'string' ? document.createTextNode(hijo) : hijo);
  }
  return el;
}

export const esTactil = (): boolean =>
  window.matchMedia('(pointer: coarse)').matches ||
  window.matchMedia('(any-pointer: coarse)').matches ||
  (navigator.maxTouchPoints ?? 0) > 0;
