// Tiny element helpers. Text only ever goes in through textContent.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  const { text, onClick, ...rest } = props;
  if (text !== undefined) node.textContent = text;
  if (onClick) node.addEventListener('click', onClick);
  Object.assign(node, rest);
  node.append(...children.filter(Boolean));
  return node;
}

export const button = (text, onClick, props = {}) => el('button', { type: 'button', text, onClick, ...props });

/** Labeled box standing in for art that has not arrived. */
export const art = (label) => el('div', { className: 'art', text: `Art placeholder: ${label}` });
