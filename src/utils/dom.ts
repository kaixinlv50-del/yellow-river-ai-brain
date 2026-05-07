export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: (string | HTMLElement)[] = []
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  children.forEach(c => {
    if (typeof c === 'string') el.appendChild(document.createTextNode(c));
    else el.appendChild(c);
  });
  return el;
}

export function qs<T extends HTMLElement>(selector: string, parent: ParentNode = document): T {
  return parent.querySelector(selector) as T;
}

export function qsa<T extends HTMLElement>(selector: string, parent: ParentNode = document): NodeListOf<T> {
  return parent.querySelectorAll(selector);
}
