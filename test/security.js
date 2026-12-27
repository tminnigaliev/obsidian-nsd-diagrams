// node test/security.js — hostile input must not get markup into the SVG.
const core = require('../src/core');
const measure = (s) => s.length * 7;
let fails = 0;
const check = (ok, msg) => { console.log(ok ? 'ok   ' : 'FAIL ', msg); if (!ok) fails++; };
const svgOf = (src, syntax) => {
  const { opts, body } = core.readOptions(src);
  return core.render(core.toModel(body, syntax || core.normSyntax(opts.syntax) || 'structorizer', core.parseOpts(opts, {})), { measure, fontSize: 14 }, opts).map(d => d.svg).join('');
};
const PAYLOAD = '"/><img src=x onerror=alert(1)><script>alert(2)</script>';
// Every tag must be one the renderer writes, and no attribute may be an event handler or a link.
const TAGS = new Set(['svg', 'g', 'rect', 'line', 'polygon', 'polyline', 'text', 'title']);
const clean = (svg) => {
  for (const m of svg.matchAll(/<\/?([A-Za-z][\w:-]*)([^>]*)>/g)) {
    if (!TAGS.has(m[1])) { console.log('   bad tag:', m[0].slice(0, 60)); return false; }
    for (const a of m[2].matchAll(/([\w:-]+)\s*=\s*"[^"]*"/g)) if (/^on|href$/i.test(a[1])) { console.log('   bad attribute:', a[0]); return false; }
    if (/[\w:-]+\s*=\s*[^"\s]/.test(m[2])) { console.log('   unquoted attribute:', m[0].slice(0, 60)); return false; }
  }
  return true;
};
const CODE = '</text><img src=x onerror=alert(1)><script>alert(2)</script>'; // no quotes: stays inside a string literal
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const xml = (rootColor, elColor, text) => `<root xmlns="http://structorizer.fisch.lu" text="&quot;${attr(text)}&quot;" type="program" color="${attr(rootColor)}" comment="${attr(text)}"><children><instruction text="&quot;${attr(text)}&quot;" color="${attr(elColor)}" comment="${attr(text)}"></instruction></children></root>`;
check(clean(svgOf(xml('x' + PAYLOAD, 'ffffff', 'a'), 'xml')), '.nsd: root colour with markup');
check(clean(svgOf(xml('ffffff', 'x' + PAYLOAD, 'a'), 'xml')), '.nsd: element colour with markup');
check(clean(svgOf(xml('ffffff', 'ffffff', PAYLOAD), 'xml')), '.nsd: text and comment with markup');
check(clean(svgOf(`title="${PAYLOAD}"\nx <- 1`)), 'title= with markup');
check(clean(svgOf(`// ${PAYLOAD}\nx <- "${PAYLOAD}" {#ff0000}`)), 'pseudocode: comment and text with markup');
check(clean(svgOf(`syntax=python\nprint("${CODE}")`)), 'python: string with markup');
check(clean(svgOf(`syntax=c\nint main() { printf("${CODE}"); }`)), 'C: string with markup');
const r = core.render(core.toModel('x <- 1', 'structorizer', { arrows: true }), { measure, fontSize: 14, background: 'red"/><img src=x onerror=1>', color: '#fff' }, {});
check(clean(r[0].svg), 'render(): background colour is checked too');
console.log(fails ? `${fails} failure(s)` : 'all ok');
process.exit(fails ? 1 : 0);
