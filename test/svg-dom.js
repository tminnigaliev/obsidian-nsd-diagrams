// node test/svg-dom.js  — checks src/svg-dom.js in a real browser (headless Edge, Windows).
// Builds a page with hostile SVG strings, lets toSvgElement() clean them, and reads the result with --dump-dom.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const core = require('../src/core');

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
if (!EDGE) { console.log('skip: Microsoft Edge not found'); process.exit(0); }

const real = core.render(core.toModel('if a then\n  x <- 1\nelse\n  y <- 2\nend', 'structorizer', { arrows: true }), { measure: (s) => s.length * 7, fontSize: 14 }, {})[0].svg;
const CASES = {
  real,
  script: '<svg xmlns="http://www.w3.org/2000/svg"><script>window.HIT=1</script><rect width="5" height="5"/></svg>',
  handlers: '<svg xmlns="http://www.w3.org/2000/svg" onload="window.HIT=2"><rect onclick="window.HIT=3" width="5" height="5"/><g onmouseover="x"><text>t</text></g></svg>',
  foreign: '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><img xmlns="http://www.w3.org/1999/xhtml" src="x" onerror="window.HIT=4"/></foreignObject></svg>',
  links: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><a href="javascript:window.HIT=5"><text>t</text></a><image xlink:href="x" onerror="window.HIT=6"/><use href="#x"/></svg>',
  html: '<img src=x onerror="window.HIT=7">',
};
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'svg-dom.js'), 'utf8');
const page = `<!DOCTYPE html><meta charset="utf-8"><body><pre id="out"></pre><script>
var module = { exports: {} };
${src}
var toSvgElement = module.exports.toSvgElement;
var CASES = ${JSON.stringify(CASES).replace(/</g, '\\u003c')};
var res = {};
for (var k in CASES) {
  try {
    var el = toSvgElement(CASES[k], document);
    document.body.appendChild(el);
    res[k] = { tags: Array.from(el.querySelectorAll('*')).map(function (e) { return e.nodeName; }).concat([el.nodeName]),
      attrs: Array.from(el.querySelectorAll('*')).concat([el]).reduce(function (a, e) { return a.concat(Array.from(e.attributes).map(function (x) { return x.name; })); }, []) };
  } catch (e) { res[k] = { error: String(e.message) }; }
}
setTimeout(function () { res.HIT = window.HIT || 0; document.getElementById('out').textContent = 'RESULT' + JSON.stringify(res) + 'END'; }, 300);
</script>`;
const file = path.join(os.tmpdir(), 'nsd-svg-dom-test.html');
fs.writeFileSync(file, page);
const dom = execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--virtual-time-budget=2000', '--dump-dom', 'file:///' + file.replace(/\\/g, '/')], { encoding: 'utf8' });
fs.unlinkSync(file);
const m = /<pre id="out">RESULT(.*?)END<\/pre>/s.exec(dom.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
if (!m) { console.log('FAIL  no result from the browser'); console.log(dom.slice(dom.indexOf('<pre'), dom.indexOf('<pre') + 400)); process.exit(1); }
const res = JSON.parse(m[1]);
let fails = 0;
const check = (ok, msg) => { console.log(ok ? 'ok   ' : 'FAIL ', msg); if (!ok) fails++; };
const ALLOWED = new Set(['svg', 'g', 'rect', 'line', 'polygon', 'polyline', 'text', 'title']);
check(res.real && res.real.tags && res.real.tags.includes('text') && res.real.tags.includes('line'), 'a real diagram keeps its shapes and texts');
for (const k of Object.keys(CASES)) {
  const r = res[k];
  if (k === 'html') { check(r.error || r.tags.every(t => ALLOWED.has(t)), 'HTML instead of SVG is refused'); continue; }
  check(r.tags && r.tags.every(t => ALLOWED.has(t)), `${k}: only drawing elements remain (${r.tags})`);
  check(r.attrs && !r.attrs.some(a => /^on|href$/i.test(a)), `${k}: no handlers or links remain`);
}
check(res.HIT === 0, 'no hostile code ran (HIT = ' + res.HIT + ')');
console.log(fails ? `${fails} failure(s)` : 'all ok');
process.exit(fails ? 1 : 0);
