// node test/check-md.js note.md [outdir] -> renders every ```nsd block of a note, reports errors, writes <outdir>/<note>.html
const fs = require('fs'), path = require('path');
const core = require('../src/core');
const [file, outDir] = process.argv.slice(2);
const md = fs.readFileSync(file, 'utf8');
const re = /^```nsd[^\n]*\n([\s\S]*?)^```/gm; let m, k = 0, bad = 0, html = '<!DOCTYPE html><meta charset="utf-8"><style>body{background:#fff;color:#222}.d{display:inline-block;margin:6px;vertical-align:top}</style>';
const measure = (s) => [...s].length * 14 * 0.55;
while ((m = re.exec(md))) {
  k++;
  const line = md.slice(0, m.index).split('\n').length;
  try {
    const { opts, body } = core.readOptions(m[1]);
    let syntax = core.normSyntax(opts.syntax);
    let src = body;
    if (opts.file) { const f = path.resolve(path.dirname(file), opts.file); src = fs.readFileSync(f, 'utf8'); syntax = syntax || core.syntaxFromPath(f); }
    const ds = core.render(core.toModel(src, syntax || 'structorizer', core.parseOpts(opts, {})), { measure, fontFamily: 'Consolas', fontSize: 14 }, opts);
    html += `<p>block ${k} (line ${line})</p>` + ds.map(d => `<div class="d">${d.svg}</div>`).join('');
    console.log(`block ${k} (line ${line}): ok, ${ds.length} diagram(s)`);
  } catch (e) { bad++; console.log(`block ${k} (line ${line}): ERROR ${e.message}`); }
}
if (outDir) { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, path.basename(file, '.md') + '.html'), html); }
process.exit(bad ? 1 : 0);
