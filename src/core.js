// Options + dispatch: source text -> list of SVG diagrams.
const { NsdError } = require('./util');
const { parseStructorizer } = require('./parse-structorizer');
const { parsePython } = require('./parse-python');
const { parseBrace } = require('./parse-brace');
const { parseOctave } = require('./parse-octave');
const { parseNsdXml } = require('./parse-nsdxml');
const { parsePascal } = require('./parse-pascal');
const { parseLua } = require('./parse-lua');
const { parseRuby } = require('./parse-ruby');
const { parseBasic } = require('./parse-basic');
const { renderSvg } = require('./render');
const KW = require('./keywords');

const SYNTAX = {
  python: 'python', py: 'python', python3: 'python',
  c: 'c', 'ansi-c': 'c', c99: 'c', 'c++': 'cpp', cpp: 'cpp', cxx: 'cpp', java: 'java', 'c#': 'csharp', cs: 'csharp', csharp: 'csharp',
  js: 'js', javascript: 'js', ts: 'js', typescript: 'js', go: 'go', golang: 'go', rust: 'rust', rs: 'rust', kotlin: 'kotlin', kt: 'kotlin', swift: 'swift',
  octave: 'octave', matlab: 'octave', m: 'octave',
  pascal: 'pascal', pas: 'pascal', delphi: 'pascal', 'object pascal': 'pascal', freepascal: 'pascal',
  lua: 'lua', ruby: 'ruby', rb: 'ruby', basic: 'basic', bas: 'basic', qbasic: 'basic', freebasic: 'basic', vb: 'basic', 'vb.net': 'basic', vbnet: 'basic', vba: 'basic', 'visual basic': 'basic',
  xml: 'xml', nsdxml: 'xml',
};
for (const k of Object.keys(SYNTAX)) KW.RESERVED.add(k);
const KEYS = ['syntax', 'title', 'scale', 'arrows', 'width', 'file', 'fontsize', 'only', 'layout'];

// Leading option lines:  syntax='C' title="Sum" scale=1.2   (may be prefixed by //, #, %, --)
function readOptions(src) {
  const lines = src.split(/\r?\n/);
  const opts = {};
  let k = 0;
  const pairRe = /([A-Za-z]+)\s*[=:]\s*("([^"]*)"|'([^']*)'|[^\s,;]+)\s*[,;]?\s*/y;
  for (; k < lines.length; k++) {
    let l = lines[k].trim();
    if (!l) { if (Object.keys(opts).length) continue; else continue; }
    l = l.replace(/^(\/\/|#|%|--|@)\s*/, '');
    const found = {}; pairRe.lastIndex = 0; let m, ok = true;
    while (pairRe.lastIndex < l.length) {
      const at = pairRe.lastIndex;
      m = pairRe.exec(l);
      if (!m || m.index !== at) { ok = false; break; }
      const key = m[1].toLowerCase();
      if (!KEYS.includes(key)) { ok = false; break; }
      found[key] = m[3] != null ? m[3] : (m[4] != null ? m[4] : m[2]);
    }
    if (!ok || !Object.keys(found).length) break;
    Object.assign(opts, found);
  }
  // keep line numbers: option lines become empty lines
  return { opts, body: lines.map((l, i) => (i < k ? '' : l)).join('\n') };
}

function normSyntax(s) {
  if (!s) return null;
  const n = String(s).trim().toLowerCase();
  const lang = KW.resolveLang(n);       // pseudocode languages (English and the profiles)
  if (lang) return lang === 'eng' ? 'structorizer' : lang;
  const v = SYNTAX[n];
  if (!v) throw new NsdError(`unknown syntax "${s}" (see the list of syntaxes in the documentation, or add a language profile)`);
  return v;
}

function syntaxFromPath(path) {
  const ext = (path.match(/\.(\w+)$/) || [])[1];
  return { nsd: 'xml', py: 'python', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', hpp: 'cpp', java: 'java', cs: 'csharp', js: 'js', mjs: 'js', ts: 'js', go: 'go', rs: 'rust', kt: 'kotlin', kts: 'kotlin', swift: 'swift', m: 'octave', pas: 'pascal', pp: 'pascal', dpr: 'pascal', lua: 'lua', rb: 'ruby', bas: 'basic', vb: 'basic' }[(ext || '').toLowerCase()] || null;
}

// cfg: { measure, fontFamily, fontSize, defaultSyntax, arrows }
function toModel(body, syntax, popts) {
  if (/^\s*(<\?xml|<root\b)/.test(body)) syntax = 'xml';
  switch (syntax) {
    case 'python': return parsePython(body, popts);
    case 'c': case 'cpp': case 'java': case 'csharp': case 'js': case 'go': case 'rust': case 'kotlin': case 'swift':
      return parseBrace(body, popts, syntax);
    case 'octave': return parseOctave(body, popts);
    case 'pascal': return parsePascal(body, popts);
    case 'lua': return parseLua(body, popts);
    case 'ruby': return parseRuby(body, popts);
    case 'basic': return parseBasic(body, popts);
    case 'xml': return parseNsdXml(body, popts);
    default: return parseStructorizer(body, popts, KW.isLang(syntax) ? syntax : 'eng');
  }
}

function render(roots, cfg, opts) {
  const fontSize = parseFloat(opts.fontsize) || cfg.fontSize || 14;
  const width = parseInt(opts.width, 10) || 0;
  let list = roots;
  if (opts.only) {
    const names = opts.only.split(/\s*,\s*/).map(s => s.toLowerCase());
    list = roots.filter(r => names.some(n => (r.title || '').toLowerCase().replace(/\(.*$/, '').trim().endsWith(n)) || (n === 'main' && r.kind === 'program'));
  }
  return list.map(r => renderSvg(r, { measure: cfg.measure, fontFamily: cfg.fontFamily, fontSize, width, background: cfg.background, color: cfg.color }));
}

function parseOpts(opts, cfg) {
  const arrows = opts.arrows != null ? !/^(false|no|0|off)$/i.test(opts.arrows) : (cfg.arrows !== false);
  return { arrows, title: opts.title || '' };
}

module.exports = { profileFromNote: KW.profileFromNote, setUserProfiles: KW.setUserProfiles, languages: KW.languages, readOptions, normSyntax, syntaxFromPath, toModel, render, parseOpts, NsdError };
