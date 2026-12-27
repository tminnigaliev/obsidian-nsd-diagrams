// The renderer's SVG string -> an SVG element, parsed as XML (not HTML), so nothing in it can run.
// As a second guard, only the elements the renderer writes are kept, without event handlers or links.
const SVG_TAGS = new Set(['svg', 'g', 'rect', 'line', 'polygon', 'polyline', 'text', 'title']);

function toSvgElement(markup, doc) {
  const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const root = parsed.documentElement;
  if (!root || root.nodeName !== 'svg' || parsed.getElementsByTagName('parsererror').length) throw new Error('internal error: bad SVG');
  const clean = (el) => {
    for (const c of Array.from(el.children)) {
      if (!SVG_TAGS.has(c.nodeName)) { c.remove(); continue; }
      clean(c);
    }
    for (const a of Array.from(el.attributes)) {
      const n = a.name.toLowerCase();
      if (n.startsWith('on') || n === 'href' || n.endsWith(':href') || n === 'style' && /url\s*\(|expression/i.test(a.value)) el.removeAttribute(a.name);
    }
  };
  clean(root);
  return (doc || document).importNode(root, true);
}

module.exports = { toSvgElement, SVG_TAGS };
