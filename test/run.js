// node test/run.js <outdir>  -> renders all samples into <outdir>/gallery.html
const fs = require('fs'), path = require('path');
const core = require('../src/core');
const samples = require('./samples');

const out = process.argv[2] || path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const FS = 14;
const measure = (s) => [...s].length * FS * 0.55; // Consolas
let html = '<!DOCTYPE html><meta charset="utf-8"><style>body{font-family:sans-serif;background:#fff;color:#222} .d{display:inline-block;margin:6px;vertical-align:top} pre{color:#b00}</style>';
let fails = 0;
for (const [name, src] of Object.entries(samples)) {
  html += `<h3>${name}</h3>`;
  try {
    const { opts, body } = core.readOptions(src);
    const syntax = core.normSyntax(opts.syntax) || 'structorizer';
    const roots = core.toModel(body, syntax, core.parseOpts(opts, {}));
    const ds = core.render(roots, { measure, fontFamily: 'Consolas', fontSize: FS }, opts);
    let one = '';
    ds.forEach(d => { one += `<div class="d">${d.svg}</div>`; });
    html += one;
    fs.writeFileSync(path.join(out, name + '.html'), '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:4px;background:#fff;color:#222} .d{display:inline-block;margin:6px;vertical-align:top}</style>' + one);
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(roots, null, 1));
    console.log('ok   ', name, ds.length, 'diagram(s)');
  } catch (e) {
    html += `<pre>${e.message}</pre>`;
    console.log(name === 'error' ? 'ok    error ->' : 'FAIL ', name, e.message);
    if (name !== 'error') { fails++; console.log(e.stack); }
  }
}
fs.writeFileSync(path.join(out, 'gallery.html'), html);
process.exit(fails ? 1 : 0);
