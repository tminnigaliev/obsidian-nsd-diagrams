// Pascal / Delphi (subset) -> NSD model.
const { E, NsdError, splitTop, arrowize, forText, collapseWs } = require('./util');
const { tokenize, matchClose } = require('./lexer');

const OPS = [':=', '<=', '>=', '<>', '..', '+=', '-=', '*=', '/=', '(.', '.)'];
const BLOCK_END = new Set(['end', 'else', 'until', 'except', 'finally', 'otherwise']);

function parsePascal(src, opts) {
  const T = tokenize(src, { lineComments: ['//'], blockComments: [['(*', '*)'], ['{', '}']], quotes: "'", doubledQuote: true, escapes: false, ops: OPS });
  let p = 0; const N = T.length;
  const peek = (k = 0) => T[p + k] || { t: 'eof', v: '', lv: '', line: N ? T[N - 1].line : 1 };
  const is = (v, k = 0) => { const t = peek(k); return t.t !== 'str' && t.lv === v; };
  const expect = (v) => { if (!is(v)) throw new NsdError(`expected "${v}" but found "${peek().v || 'end of text'}"`, peek().line); return T[p++]; };
  const text = (a, b) => (a >= b ? '' : collapseWs(src.slice(T[a].s, T[b - 1].e)));
  const isOpen = (i) => T[i] && T[i].t === 'op' && '([{'.includes(T[i].v);
  const mc = (i) => matchClose(T, i);
  const A = (s) => arrowize(s, opts);

  const defined = new Set();
  for (let i = 0; i + 1 < N; i++) if ((T[i].lv === 'procedure' || T[i].lv === 'function') && T[i + 1].t === 'id') defined.add(T[i + 1].lv);

  // tokens until one of the stop words / ';' at depth 0
  function until(stops) {
    const a = p;
    while (p < N) {
      const t = T[p];
      if (t.t === 'op' && t.v === ';') break;
      if (t.t === 'id' && (stops.has(t.lv) || BLOCK_END.has(t.lv))) break;
      if (isOpen(p)) p = mc(p); else p++;
    }
    return [a, p];
  }
  const condUntil = (w) => { const [a, b] = until(new Set([w])); expect(w); return text(a, b); };

  function stmtSeq(stops) { // statements separated by ';' until a stop word
    const out = [];
    while (p < N && !stops.some(s => is(s))) {
      if (is(';')) { p++; continue; }
      const before = p;
      out.push(...stmt());
      if (is(';')) p++;
      else if (p === before) p++;
    }
    return out;
  }

  function stmt() {
    const t = peek();
    switch (t.lv) {
      case 'begin': { p++; const b = stmtSeq(['end']); expect('end'); return b; }
      case 'if': {
        p++; const c = condUntil('then');
        const yes = is(';') || is('else') ? [] : stmt();
        let no = [];
        if (is('else')) { p++; no = is(';') || is('end') ? [] : stmt(); }
        return [E.alt(c, yes, no)];
      }
      case 'while': { p++; const c = condUntil('do'); return [E.loop('while', 'while ' + c, stmt())]; }
      case 'repeat': {
        p++; const b = stmtSeq(['until']); expect('until');
        const [a, e] = until(new Set()); return [E.repeat('until ' + text(a, e), b)];
      }
      case 'for': {
        p++; const [a, e] = until(new Set(['do'])); expect('do');
        const h = text(a, e); const b = stmt(); let m;
        if ((m = h.match(/^(\w+)\s*:=\s*(.+?)\s+(to|downto)\s+(.+)$/i))) {
          return [E.loop('for', forText(m[1], m[2], m[4], m[3].toLowerCase() === 'downto' ? '-1' : null, opts), b)];
        }
        if ((m = h.match(/^(\w+)\s+in\s+(.+)$/i))) return [E.loop('foreach', `foreach ${m[1]} in ${m[2]}`, b)];
        return [E.loop('for', 'for ' + h, b)];
      }
      case 'case': {
        p++; const disc = condUntil('of');
        const branches = []; let hasDefault = false;
        while (p < N && !is('end')) {
          if (is(';')) { p++; continue; }
          if (is('else') || is('otherwise')) {
            p++; hasDefault = true;
            branches.push({ label: 'else', body: stmtSeq(['end']), isDefault: true });
            break;
          }
          const a = p; while (p < N && !is(':')) { if (isOpen(p)) p = mc(p); else p++; }
          const label = text(a, p); expect(':');
          const b = is(';') ? [] : stmt();
          branches.push({ label, body: b, isDefault: false });
        }
        expect('end');
        return [E.kase(disc, branches, hasDefault)];
      }
      case 'try': {
        p++; const b = stmtSeq(['except', 'finally']);
        let catchText = '', catchBody = [], fin = null;
        if (is('except')) {
          p++;
          if (is('on')) { // on E: Exception do stmt; ...
            const branches = [];
            while (is('on')) {
              p++; const [a, e] = until(new Set(['do'])); expect('do');
              branches.push({ label: text(a, e), body: stmt(), isDefault: false });
              if (is(';')) p++;
            }
            if (is('else')) { p++; branches.push({ label: 'else', body: stmtSeq(['end']), isDefault: true }); }
            catchBody = branches.length === 1 ? branches[0].body : [E.kase('exception', branches, branches.some(x => x.isDefault))];
            if (branches.length === 1) catchText = branches[0].label;
          } else catchBody = stmtSeq(['end', 'finally']);
        }
        if (is('finally')) { p++; fin = stmtSeq(['end']); }
        expect('end');
        return [E.tryc(b, catchText, catchBody, fin)];
      }
      case 'with': { p++; until(new Set(['do'])); expect('do'); return stmt(); }
      case 'break': p++; return [E.jump('leave')];
      case 'continue': p++; return [E.jump('continue')];
      case 'exit': { p++; const arg = is('(') ? text(p + 1, mc(p) - 1) : ''; if (is('(')) p = mc(p); return [E.jump(('return ' + arg).trim())]; }
      case 'halt': { p++; const arg = is('(') ? text(p + 1, mc(p) - 1) : ''; if (is('(')) p = mc(p); return [E.jump(('exit ' + arg).trim())]; }
      case 'raise': { p++; const [a, e] = until(new Set()); return [E.jump(('throw ' + text(a, e)).trim())]; }
      case 'goto': { p++; const [a, e] = until(new Set()); return [E.jump('goto ' + text(a, e))]; }
    }
    if (t.t === 'id' && BLOCK_END.has(t.lv)) throw new NsdError(`unexpected "${t.v}"`, t.line);
    if (t.t === 'num' && is(':', 1)) { p += 2; return []; } // label
    const [a, e] = until(new Set());
    if (a === e) return [];
    return simple(a, e);
  }

  function simple(a, e) {
    const s = text(a, e);
    let m;
    if ((m = s.match(/^(writeln|write)\s*(\((.*)\))?$/i))) return [E.instr(('OUTPUT ' + (m[3] || '')).trim())];
    if ((m = s.match(/^(readln|read)\s*(\((.*)\))?$/i))) return [E.instr(('INPUT ' + (m[3] || '')).trim())];
    const name = (s.match(/^(?:\w+\s*:=\s*)?(\w+)\s*(\(|$)/) || [])[1];
    if (name && defined.has(name.toLowerCase()) && !/^\w+\s*:=\s*\w+$/.test(s) && (s.includes('(') || !s.includes(':='))) return [E.call(A(s))];
    return [E.instr(A(s))];
  }

  // ---- declarations
  const roots = [];
  let mainTitle = opts.title || '', mainBody = null;

  function skipSections() {
    for (;;) {
      if (is('uses') || is('label')) { while (p < N && !is(';')) p++; p++; continue; }
      if (is('const') || is('type') || is('var') || is('resourcestring') || is('threadvar')) {
        p++;
        while (p < N && !['const', 'type', 'var', 'procedure', 'function', 'begin', 'label', 'implementation', 'initialization', 'constructor', 'destructor', 'end'].includes(peek().lv)) {
          if (is('record') || is('class') || is('object') || is('interface')) { // skip until matching end
            let depth = 0;
            while (p < N) { if (['record', 'class', 'object', 'case', 'interface', 'try', 'begin'].includes(peek().lv) && peek().t === 'id') depth++; if (is('end')) { depth--; if (depth === 0) { p++; break; } } p++; }
            continue;
          }
          if (isOpen(p)) p = mc(p); else p++;
        }
        continue;
      }
      break;
    }
  }

  function routine() { // at 'procedure' | 'function' | 'constructor' | 'destructor'
    const kind = peek().lv; p++;
    const a = p;
    while (p < N && !is(';')) { if (isOpen(p)) p = mc(p); else p++; }
    const head = text(a, p); p++;
    // directives
    while (['forward', 'overload', 'virtual', 'override', 'static', 'inline', 'cdecl', 'stdcall', 'register', 'abstract', 'external'].includes(peek().lv)) {
      const dir = peek().lv; p++; if (is(';')) p++;
      if (dir === 'forward' || dir === 'external' || dir === 'abstract') return;
    }
    skipSections();
    while (['procedure', 'function', 'constructor', 'destructor'].includes(peek().lv)) { routine(); skipSections(); }
    if (!is('begin')) return; // declaration only (interface part)
    p++;
    const body = stmtSeq(['end']); expect('end'); if (is(';')) p++;
    roots.push(E.root('sub', head, body));
    void kind;
  }

  if (is('program') || is('unit') || is('library')) {
    const isProg = is('program'); p++;
    if (isProg && !opts.title) mainTitle = peek().v;
    while (p < N && !is(';')) p++; p++;
  }
  // a bare statement list (no declarations, no begin) is allowed
  const hasStructure = T.some(t => ['begin', 'procedure', 'function', 'program', 'var', 'const', 'uses'].includes(t.lv) && t.t === 'id');
  if (!hasStructure) return [E.root('program', mainTitle, stmtSeq([]))];

  while (p < N) {
    skipSections();
    if (['procedure', 'function', 'constructor', 'destructor'].includes(peek().lv)) { routine(); continue; }
    if (is('interface') || is('implementation') || is('initialization') || is('finalization')) { p++; continue; }
    if (is('begin')) {
      p++; mainBody = stmtSeq(['end']); expect('end');
      if (is('.')) p++;
      continue;
    }
    if (is('end')) { p++; if (is('.')) p++; continue; }
    if (p < N) {
      if (!mainBody) { mainBody = stmtSeq([]); continue; }
      throw new NsdError(`unexpected "${peek().v}"`, peek().line);
    }
  }
  if (mainBody) roots.unshift(E.root('program', mainTitle, mainBody));
  if (!roots.length) roots.push(E.root('program', mainTitle, []));
  return roots;
}

module.exports = { parsePascal };
