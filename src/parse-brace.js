// Brace languages -> NSD model: C, C++, Java, C#, JavaScript, Go, Rust, Kotlin, Swift.
const { E, NsdError, splitTop, convAssign, forText, offsetExpr, collapseWs, ARROW } = require('./util');
const { tokenize, matchClose } = require('./lexer');

const D = {
  c:      { parenCond: true,  globals: true, labels: true, cswitch: true },
  cpp:    { parenCond: true,  globals: true, labels: true, cswitch: true, tryc: true, containers: ['class', 'struct', 'namespace', 'union'] },
  java:   { parenCond: true,  labels: true, cswitch: true, tryc: true, containers: ['class', 'interface', 'enum', 'record'] },
  csharp: { parenCond: true,  labels: true, cswitch: true, tryc: true, script: true, containers: ['class', 'struct', 'interface', 'namespace', 'record', 'enum'] },
  js:     { parenCond: true,  asi: true, labels: true, cswitch: true, tryc: true, script: true, funcKw: 'function', containers: ['class'] },
  go:     { parenCond: false, asi: true, globals: true, labels: true, funcKw: 'func', goswitch: true },
  rust:   { parenCond: false, globals: true, funcKw: 'fn', containers: ['impl', 'mod', 'trait'], rangeExcl: true },
  kotlin: { parenCond: true,  asi: true, script: true, funcKw: 'fun', tryc: true, containers: ['class', 'object', 'interface'], rangeIncl: true },
  swift:  { parenCond: false, asi: true, script: true, funcKw: 'func', goswitch: true, containers: ['class', 'struct', 'extension', 'enum', 'protocol', 'actor'] },
};

const MODIFIERS = new Set(['public', 'private', 'protected', 'internal', 'static', 'final', 'abstract', 'sealed', 'open', 'override',
  'virtual', 'inline', 'extern', 'export', 'default', 'async', 'pub', 'unsafe', 'const', 'constexpr', 'partial', 'data', 'readonly',
  'synchronized', 'native', 'strictfp', 'suspend', 'operator', 'infix', 'tailrec', 'external', 'mutating', 'nonmutating',
  'fileprivate', 'required', 'convenience', 'lateinit', 'inner', 'companion', 'explicit', 'friend', 'noexcept', 'enum', 'value', 'annotation']);
const STMT_KW = new Set(['if', 'else', 'while', 'for', 'foreach', 'do', 'switch', 'case', 'default', 'return', 'break', 'continue', 'goto',
  'try', 'catch', 'finally', 'throw', 'when', 'match', 'loop', 'repeat', 'guard', 'defer', 'select', 'sizeof', 'new', 'delete', 'typeof', 'using', 'lock', 'fallthrough', 'in', 'is', 'as', 'yield', 'await', 'return!']);
const IMPORT_KW = new Set(['import', 'package', 'using', 'use', 'include', 'typealias', 'module', 'extern']);

const OUTPUT_FN = /^(printf|puts|putchar|print|println|System\.out\.(println|print|printf)|System\.err\.println|Console\.(WriteLine|Write)|console\.(log|info|warn|error)|alert|document\.write(ln)?|fmt\.(Println|Printf|Print)|println!|print!|eprintln!|eprint!|NSLog|debugPrint|std::printf|std::puts)$/;
const INPUT_STMT_FN = /^(scanf|fmt\.(Scan|Scanln|Scanf)|std::scanf)$/;
const INPUT_RHS = /(^|[^\w])(readLine|readln|ReadLine|prompt|readline|nextInt|nextLine|nextDouble|nextFloat|nextLong|nextBoolean|next|Read)\s*\(/;
const EXIT_FN = /^(exit|_exit|System\.exit|Environment\.Exit|process\.exit|os\.Exit|std::process::exit|process::exit|exitProcess|std::exit)$/;
const PANIC_FN = /^(panic|panic!|fatalError|abort|std::abort)$/;

function parseBrace(src, opts, dialect = 'c') {
  const d = D[dialect] || D.c;
  const T = tokenize(src, {
    lineComments: ['//'], blockComments: [['/*', '*/']], quotes: '"\'', backtick: dialect === 'js' || dialect === 'kotlin',
    preprocessor: true, strictChar: dialect === 'rust' || dialect === 'swift', multilineStrings: dialect === 'swift' || dialect === 'kotlin',
  });
  let p = 0;
  const N = T.length;
  const peek = (k = 0) => T[p + k] || { t: 'eof', v: '', line: N ? T[N - 1].line : 1 };
  const is = (v, k = 0) => { const t = peek(k); return t.v === v && t.t !== 'str'; };
  const expect = (v) => {
    if (!is(v)) throw new NsdError(`expected "${v}" but found "${peek().v || 'end of text'}"`, peek().line);
    return T[p++];
  };
  const text = (a, b) => (a >= b ? '' : collapseWs(src.slice(T[a].s, T[b - 1].e)));
  const mc = (i) => matchClose(T, i);
  const isOpen = (i) => T[i] && T[i].t === 'op' && '([{'.includes(T[i].v);
  const A = (t) => {
    if (dialect === 'go' && opts.arrows) {
      const i = t.indexOf(':=');
      if (i > 0 && !/^\s*(if|for|switch)\b/.test(t)) return t.slice(0, i).trimEnd() + ` ${ARROW} ` + t.slice(i + 2).trimStart();
    }
    return convAssign(t, opts);
  };

  // ---- defined function names (for CALL) and whether there are definitions at all
  const defined = new Set();
  let hasDefs = false;
  const KWS = new Set([...STMT_KW]);
  for (let i = 0; i < N; i++) {
    const t = T[i];
    if (t.t !== 'id') continue;
    if (d.funcKw && t.v === d.funcKw) {
      hasDefs = true;
      let j = i + 1;
      if (T[j] && T[j].v === '(') j = mc(j);           // Go receiver
      if (T[j] && T[j].v === '<') { while (T[j] && T[j].v !== '>') j++; j++; } // Kotlin generics
      while (T[j] && T[j + 1] && T[j + 1].v === '.' ) j += 2; // Kotlin extension Foo.bar
      if (T[j] && T[j].t === 'id') defined.add(T[j].v);
      continue;
    }
    if ((d.containers || []).includes(t.v) && T[i + 1] && T[i + 1].t === 'id') hasDefs = true;
    if (T[i + 1] && T[i + 1].v === '(' && !KWS.has(t.v)) {
      let j;
      try { j = mc(i + 1); } catch (e) { continue; }
      while (T[j] && T[j].t === 'id' && ['const', 'throws', 'override', 'noexcept', 'final', 'mutable'].includes(T[j].v)) { j++; while (T[j] && T[j].t === 'id' && T[j - 1].v === 'throws') j++; }
      if (T[j] && T[j].v === '{' && ['c', 'cpp', 'java', 'csharp', 'js'].includes(dialect)) {
        const prev = T[i - 1];
        if (!prev || prev.t === 'id' || ['*', '&', '>', '}', ';', ']', '~', ':'].includes(prev.v) || (dialect === 'js')) { defined.add(t.v); hasDefs = true; }
      }
      if (dialect === 'js' && T[j] && T[j].v === '=>' && T[i - 1] && T[i - 1].v === '=') defined.add(T[i - 2] ? T[i - 2].v : '');
    }
    if (dialect === 'js' && t.v === '=' ) { /* const f = function(...) */ }
  }
  if (dialect === 'js') for (let i = 0; i + 3 < N; i++) {
    if (T[i].t === 'id' && T[i + 1].v === '=' && (T[i + 2].v === 'function' || T[i + 2].v === '(' || T[i + 2].v === 'async')) {
      if (T[i + 2].v === '(') { try { const j = mc(i + 2); if (T[j] && T[j].v === '=>') { defined.add(T[i].v); hasDefs = true; } } catch (e) { /**/ } }
      else { defined.add(T[i].v); hasDefs = true; }
    }
  }

  // ---- statement end with ASI
  const CONT_END = new Set(['=', '+', '-', '*', '/', '%', '&&', '||', ',', '.', '(', '[', '{', ':', '->', '=>', '==', '!=', '<', '>', '<=', '>=',
    '+=', '-=', '*=', '/=', '%=', '|', '&', '^', '?.', '::', '..', '..<', '...', '..=', '<<', '>>', '===', '!==', ':=', '?:', '**']);
  const CONT_START = new Set(['.', '?.', '?:', '&&', '||', ')', ']', ':', '?', '..', '..<', '...', '=>', '->', 'else_never']);
  const newLineBreak = (k, a) => d.asi && k > a && T[k].line > T[k - 1].line && !(T[k - 1].t === 'op' && CONT_END.has(T[k - 1].v)) && !(T[k].t === 'op' && CONT_START.has(T[k].v));

  function untilEnd() { // -> [a, b)
    const a = p;
    while (p < N) {
      const t = T[p];
      if (t.t === 'op' && (t.v === ';' || t.v === '}')) break;
      if (newLineBreak(p, a)) break;
      if (isOpen(p)) p = mc(p); else p++;
    }
    const b = p;
    if (is(';')) p++;
    return [a, b];
  }
  function parenText() {
    const a = p; expect('(');
    const b = mc(a); p = b;
    return text(a + 1, b - 1);
  }
  // tokens until a "{" at depth 0 (non-paren conditions)
  function untilBrace() {
    const a = p;
    while (p < N && !is('{')) { if (isOpen(p)) p = mc(p); else p++; }
    return text(a, p);
  }
  function cond() {
    if (d.parenCond && is('(')) return parenText();
    return untilBrace();
  }
  function skipAnnotations() {
    while (is('@') && peek(1).t === 'id') { p += 2; while (is('.') && peek(1).t === 'id') p += 2; if (is('(')) p = mc(p); }
    while (is('#') && is('[', 1)) { p++; p = mc(p); }
  }

  const ctx = [];

  // ---- simple statements
  function calleeOf(a, b) { // whole statement is a call?  -> {path, open}
    if (b - a < 3 || T[b - 1].v !== ')') return null;
    let open = -1;
    for (let i = a; i < b; i++) {
      if (T[i].v === '(' && T[i].t === 'op') { try { if (mc(i) === b) { open = i; break; } } catch (e) { return null; } }
      if (isOpen(i) && T[i].v !== '(') return null;
    }
    if (open <= a) return null;
    for (let i = a; i < open; i++) if (!(T[i].t === 'id' || ['.', '::', '!', '->'].includes(T[i].v))) return null;
    return { path: text(a, open).replace(/\s+/g, ''), open };
  }
  function simple(a, b) {
    if (a >= b) return [];
    const t = text(a, b).replace(/;$/, '');
    let m;
    const cal = calleeOf(a, b);
    if (cal) {
      const args = text(cal.open + 1, b - 1);
      if (OUTPUT_FN.test(cal.path)) return [E.instr(('OUTPUT ' + args).trim())];
      if (INPUT_STMT_FN.test(cal.path)) {
        let parts = splitTop(args, ',').map(s => s.trim());
        if (parts.length && /^["']/.test(parts[0]) && parts.length > 1) parts = parts.slice(1);
        return [E.instr('INPUT ' + parts.map(s => s.replace(/^&\s*(mut\s+)?/, '')).join(', '))];
      }
      if (EXIT_FN.test(cal.path)) return [E.jump(('exit ' + args).trim())];
      if (PANIC_FN.test(cal.path)) return [E.jump(('throw ' + args).trim())];
      const name = cal.path.split(/\.|::/).pop().replace(/!$/, '');
      if (defined.has(name)) return [E.call(A(t))];
    }
    if ((m = t.match(/read_line\s*\(\s*&\s*mut\s+(\w+)/))) return [E.instr('INPUT ' + m[1])];
    if ((m = t.match(/^(std::)?getline\s*\(\s*(std::)?cin\s*,\s*(\w+)/))) return [E.instr('INPUT ' + m[3])];
    if ((m = t.match(/^(std::)?c(?:out|err)\s*<<\s*(.*)$/))) {
      const parts = m[2].split(/\s*<<\s*/).filter(x => !/^(std::)?endl$/.test(x));
      return [E.instr('OUTPUT ' + parts.join(', '))];
    }
    if ((m = t.match(/^(std::)?cin\s*>>\s*(.*)$/))) return [E.instr('INPUT ' + m[2].split(/\s*>>\s*/).join(', '))];
    // x = readLine() / Scanner.nextInt() / prompt("…")
    const ai = assignIndex(t);
    if (ai) {
      const lhs = ai.lhs, rhs = ai.rhs;
      if (INPUT_RHS.test(rhs) && !/[+\-*/]\s*\w+\s*\(/.test(rhs.replace(/^[\w.]+\(/, ''))) {
        const v = lhsVar(lhs);
        const pm = rhs.match(/(prompt|input|readline)\s*\(\s*(["'`].*?["'`])/);
        return [E.instr(`INPUT ${pm ? pm[2] + ' ' : ''}${v}`)];
      }
      const rc = rhs.match(/^(?:try\s+|await\s+)?([\w.]+)\s*\(/);
      if (rc && defined.has(rc[1].split('.').pop())) return [E.call(A(t))];
    }
    return [E.instr(A(t))];
  }
  function assignIndex(t) {
    let m = t.match(/^(.*?[^=!<>+\-*/%&|^:])\s*(:?=)\s*([^=].*)$/);
    if (!m) return null;
    if (/[([{]/.test(m[1]) && !/^\s*(let|var|val|const|auto)\b/.test(m[1]) && /\(/.test(m[1])) return null;
    return { lhs: m[1].trim(), rhs: m[3].trim() };
  }
  function lhsVar(lhs) {
    const noType = lhs.replace(/:\s*[\w<>?,\s\[\]]+$/, '');
    const ids = noType.match(/[\w$]+(\[[^\]]*\])?/g) || [lhs];
    return ids[ids.length - 1];
  }

  // ---- for loops
  function rangeFor(v, expr, body) {
    let m, e = expr.trim();
    const mk = (from, to, step) => E.loop('for', forText(v, from, to, step, opts), body);
    if (dialect === 'rust') {
      if ((m = e.match(/^\((.+?)\s*(\.\.=?)\s*(.+?)\)\.rev\(\)$/))) return mk(m[2] === '..=' ? m[3] : offsetExpr(m[3], -1), m[1], '-1');
      if ((m = e.match(/^\((.+?)\s*(\.\.=?)\s*(.+?)\)\.step_by\((.+)\)$/))) return mk(m[1], m[2] === '..=' ? m[3] : offsetExpr(m[3], -1), m[4]);
      if ((m = e.match(/^(.+?)\s*(\.\.=?)\s*(.+)$/)) && !/\.\./.test(m[3])) return mk(m[1], m[2] === '..=' ? m[3] : offsetExpr(m[3], -1));
    }
    if (dialect === 'swift') {
      if ((m = e.match(/^stride\s*\(\s*from:\s*(.+?),\s*(to|through):\s*(.+?),\s*by:\s*(.+)\)$/))) {
        const st = m[4].trim(); const neg = /^-/.test(st);
        return mk(m[1], m[2] === 'through' ? m[3] : offsetExpr(m[3], neg ? 1 : -1), st);
      }
      if ((m = e.match(/^\((.+?)\s*(\.\.\.|\.\.<)\s*(.+?)\)\.reversed\(\)$/))) return mk(m[2] === '...' ? m[3] : offsetExpr(m[3], -1), m[1], '-1');
      if ((m = e.match(/^(.+?)\s*(\.\.\.|\.\.<)\s*(.+)$/))) return mk(m[1], m[2] === '...' ? m[3] : offsetExpr(m[3], -1));
    }
    if (dialect === 'kotlin') {
      let step = null;
      if ((m = e.match(/^(.*?)\s+step\s+(.+)$/))) { e = m[1]; step = m[2].trim(); }
      if ((m = e.match(/^(.+?)\s+downTo\s+(.+)$/))) return mk(m[1], m[2], '-' + (step || '1'));
      if ((m = e.match(/^(.+?)\s+until\s+(.+)$/)) || (m = e.match(/^(.+?)\s*\.\.<\s*(.+)$/))) return mk(m[1], offsetExpr(m[2], -1), step);
      if ((m = e.match(/^(.+?)\s*\.\.\s*(.+)$/))) return mk(m[1], m[2], step);
    }
    return E.loop('foreach', `foreach ${v} in ${expr}`, body);
  }
  function cFor(init, cnd, inc) {
    let m, v, from;
    if ((m = init.match(/^(?:[\w\s*<>:]+\s)?(\w+)\s*:?=\s*(.+)$/))) { v = m[1]; from = m[2]; } else return null;
    const c = cnd.match(new RegExp(`^${v}\\s*(<=|<|>=|>)\\s*(.+)$`));
    if (!c) return null;
    const i1 = inc.replace(/\s+/g, '');
    let step;
    if (i1 === `${v}++` || i1 === `++${v}`) step = 1;
    else if (i1 === `${v}--` || i1 === `--${v}`) step = -1;
    else if ((m = i1.match(new RegExp(`^${v}([+-])=(\\d+)$`)))) step = (m[1] === '-' ? -1 : 1) * parseInt(m[2], 10);
    else if ((m = i1.match(new RegExp(`^${v}=${v}([+-])(\\d+)$`)))) step = (m[1] === '-' ? -1 : 1) * parseInt(m[2], 10);
    else return null;
    let to;
    if (step > 0 && c[1] === '<') to = offsetExpr(c[2], -1);
    else if (step > 0 && c[1] === '<=') to = c[2];
    else if (step < 0 && c[1] === '>') to = offsetExpr(c[2], 1);
    else if (step < 0 && c[1] === '>=') to = c[2];
    else return null;
    return forText(v, from, to, step === 1 ? null : String(step), opts);
  }
  function forStmt() {
    p++; // for
    if (dialect === 'go') {
      const h = untilBrace();
      ctx.push('loop'); const b = body(); ctx.pop();
      if (!h) return E.forever(b);
      let m;
      if ((m = h.match(/^(.+?)\s*:?=\s*range\s+(.+)$/))) return E.loop('foreach', `foreach ${m[1]} in ${m[2]}`, b);
      if ((m = h.match(/^range\s+(.+)$/))) return E.loop('foreach', `foreach in ${m[1]}`, b);
      const parts = splitTop(h, ';').map(s => s.trim());
      if (parts.length === 3) { const ft = cFor(parts[0], parts[1], parts[2]); return ft ? E.loop('for', ft, b) : E.loop('for', `for ${h}`, b); }
      return E.loop('while', 'while ' + h, b);
    }
    if (dialect === 'rust' || dialect === 'swift') {
      const h = untilBrace();
      ctx.push('loop'); const b = body(); ctx.pop();
      const m = h.match(/^(?:case\s+)?(.+?)\s+in\s+(.+)$/);
      return m ? rangeFor(m[1].trim(), m[2].trim(), b) : E.loop('foreach', 'for ' + h, b);
    }
    const h = parenText();
    ctx.push('loop'); const b = body(); ctx.pop();
    const parts = splitTop(h, ';').map(s => s.trim());
    if (parts.length === 3) {
      if (!parts[0] && !parts[1] && !parts[2]) return E.forever(b);
      const ft = cFor(parts[0], parts[1], parts[2]);
      if (ft) return E.loop('for', ft, b);
      return E.loop('for', `for (${h})`, b);
    }
    let m;
    if ((m = h.match(/^(?:.*?\s)?([\w$]+|\[.*\]|\{.*\}|\(.*\))\s+(of|in)\s+(.+)$/)) && dialect !== 'kotlin') return E.loop('foreach', `foreach ${m[1]} in ${m[3]}`, b);
    if (dialect === 'kotlin' && (m = h.match(/^(.+?)\s+in\s+(.+)$/))) return rangeFor(m[1].trim(), m[2].trim(), b);
    if ((m = h.match(/^(.*?)([\w$]+)\s*:\s*(.+)$/))) return E.loop('foreach', `foreach ${m[2]} in ${m[3]}`, b);
    return E.loop('for', `for (${h})`, b);
  }

  // ---- switch-like
  function cSwitch() {
    p++; const disc = cond(); expect('{');
    ctx.push('switch');
    const branches = []; let cur = null, hasDefault = false;
    while (p < N && !is('}')) {
      if (is('case') || is('default')) {
        const isDef = is('default'); p++;
        let label = 'default';
        if (!isDef) { const a = p; while (p < N && !is(':') && !is('->')) { if (isOpen(p)) p = mc(p); else p++; } label = text(a, p); }
        const arrow = is('->'); p++;
        if (arrow) { // Java 14 arrow case
          const bd = is('{') ? body() : stmt();
          branches.push({ label, body: bd, isDefault: isDef, closed: true });
          if (isDef) hasDefault = true;
          cur = null; continue;
        }
        if (cur && cur.body.length === 0 && !cur.closed) {
          if (isDef) { cur.isDefault = true; cur.label = 'default'; } else if (!cur.isDefault) cur.label += ', ' + label;
        } else { cur = { label, body: [], isDefault: isDef }; branches.push(cur); }
        if (isDef) hasDefault = true;
        continue;
      }
      if (!cur) throw new NsdError('statement before the first "case"', peek().line);
      if (is('break') && (is(';', 1) || peek(1).line > peek().line || is('}', 1))) { p++; if (is(';')) p++; cur.closed = true; continue; }
      cur.body.push(...stmt());
    }
    expect('}'); ctx.pop();
    const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
    return E.kase(disc, rest.concat(def), hasDefault);
  }
  function goSwitch() { // Go / Swift: no fall-through, no parens
    p++; const disc = untilBrace(); expect('{');
    ctx.push('gswitch');
    const branches = []; let cur = null, hasDefault = false;
    while (p < N && !is('}')) {
      if (is('case') || is('default')) {
        const isDef = is('default'); p++;
        let label = 'default';
        if (!isDef) { const a = p; while (p < N && !is(':')) { if (isOpen(p)) p = mc(p); else p++; } label = text(a, p); }
        expect(':');
        cur = { label, body: [], isDefault: isDef }; branches.push(cur);
        if (isDef) hasDefault = true;
        continue;
      }
      if (!cur) throw new NsdError('statement before the first "case"', peek().line);
      if (is('fallthrough')) { p++; if (is(';')) p++; continue; }
      cur.body.push(...stmt());
    }
    expect('}'); ctx.pop();
    const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
    return E.kase(disc.replace(/^.*;\s*/, ''), rest.concat(def), hasDefault);
  }
  function whenStmt() { // Kotlin
    p++; const disc = is('(') ? parenText() : ''; expect('{');
    const branches = []; let hasDefault = false;
    while (p < N && !is('}')) {
      if (is(';')) { p++; continue; }
      const a = p; while (p < N && !is('->')) { if (isOpen(p)) p = mc(p); else p++; }
      const label = text(a, p); expect('->');
      const bd = is('{') ? body() : stmt();
      const isDef = label === 'else';
      if (isDef) hasDefault = true;
      branches.push({ label: isDef ? 'else' : label, body: bd, isDefault: isDef });
    }
    expect('}');
    const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
    return E.kase(disc, rest.concat(def), hasDefault);
  }
  function matchStmt() { // Rust
    p++; const disc = untilBrace(); expect('{');
    const branches = []; let hasDefault = false;
    while (p < N && !is('}')) {
      if (is(',')) { p++; continue; }
      const a = p; while (p < N && !is('=>')) { if (isOpen(p)) p = mc(p); else p++; }
      let label = text(a, p); expect('=>');
      let bd;
      if (is('{')) { bd = body(); }
      else {
        const b0 = p; while (p < N && !is(',') && !is('}')) { if (isOpen(p)) p = mc(p); else p++; }
        bd = jumpOrSimple(b0, p);
      }
      if (is(',')) p++;
      const isDef = label === '_';
      if (isDef) { hasDefault = true; label = 'default'; } else label = splitTop(label, '|').map(s => s.trim()).join(', ');
      branches.push({ label, body: bd, isDefault: isDef });
    }
    expect('}');
    const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
    return E.kase(disc, rest.concat(def), hasDefault);
  }
  function jumpOrSimple(a, b) {
    const v = T[a] && T[a].v;
    if (v === 'return' || v === 'break' || v === 'continue' || v === 'throw') {
      const rest = text(a + 1, b);
      const kw = v === 'break' ? 'leave' : v;
      return [E.jump((kw + ' ' + rest).trim())];
    }
    return simple(a, b);
  }

  function tryStmt(kw) {
    p++; // try / do (Swift)
    if (is('(')) parenText(); // Java try-with-resources
    const b = body();
    let catchText = '', catchBody = [], fin = null, n = 0;
    while (is('catch')) {
      p++;
      let ct = '';
      if (is('(')) ct = parenText(); else if (!is('{')) ct = untilBrace();
      if (is('when') ) { p++; ct += ' when ' + parenText(); }
      const cb = body();
      if (n++ === 0) { catchText = ct; catchBody = cb; } else catchBody.push(...cb);
    }
    if (is('finally')) { p++; fin = body(); }
    return E.tryc(b, catchText, catchBody, fin);
  }

  function body() {
    if (is('{')) { p++; const l = stmtList(); expect('}'); return l; }
    return stmt();
  }
  function stmtList() {
    const out = [];
    while (p < N && !is('}')) out.push(...stmt());
    return out;
  }

  function stmt() {
    skipAnnotations();
    const tk = peek();
    if (tk.t === 'eof') return [];
    if (tk.v === ';' && tk.t === 'op') { p++; return []; }
    if (tk.v === '{' && tk.t === 'op') { p++; const l = stmtList(); expect('}'); return l; }
    if (tk.t === 'id') {
      switch (tk.v) {
        case 'if': {
          p++;
          if (dialect === 'swift' || dialect === 'rust') { /* if let … */ }
          const c = cond(); const yes = body();
          let no = [];
          if (is('else')) { p++; no = body(); }
          return [E.alt(c, yes, no)];
        }
        case 'guard': if (dialect === 'swift') {
          p++; const a = p; while (p < N && !is('else')) { if (isOpen(p)) p = mc(p); else p++; }
          const c = text(a, p); expect('else');
          return [E.alt(c, [], body())];
        } break;
        case 'while': {
          p++; const c = cond(); ctx.push('loop'); const b = body(); ctx.pop();
          if (/^\(?\s*(1|true|TRUE)\s*\)?$/.test(c.trim())) return [E.forever(b)];
          return [E.loop('while', d.parenCond ? `while (${c})` : `while ${c}`, b)];
        }
        case 'loop': if (dialect === 'rust' && is('{', 1)) { p++; ctx.push('loop'); const b = body(); ctx.pop(); return [E.forever(b)]; } break;
        case 'repeat': if (dialect === 'swift' && is('{', 1)) {
          p++; ctx.push('loop'); const b = body(); ctx.pop(); expect('while'); const [a, e] = untilEnd();
          return [E.repeat('while ' + text(a, e), b)];
        } break;
        case 'do': {
          if (dialect === 'swift') return [tryStmt('do')];
          p++; ctx.push('loop'); const b = body(); ctx.pop();
          expect('while'); const c = cond(); if (is(';')) p++;
          return [E.repeat(`while (${c})`, b)];
        }
        case 'for': return [forStmt()];
        case 'foreach': if (dialect === 'csharp') {
          p++; const h = parenText(); ctx.push('loop'); const b = body(); ctx.pop();
          const m = h.match(/^(?:.*?\s)?(\w+)\s+in\s+(.+)$/);
          return [E.loop('foreach', m ? `foreach ${m[1]} in ${m[2]}` : `foreach (${h})`, b)];
        } break;
        case 'switch': return [d.goswitch ? goSwitch() : cSwitch()];
        case 'select': if (dialect === 'go' && is('{', 1)) return [goSwitch()]; break;
        case 'when': if (dialect === 'kotlin' && (is('(', 1) || is('{', 1))) return [whenStmt()]; break;
        case 'match': if (dialect === 'rust') return [matchStmt()]; break;
        case 'try': if (d.tryc && (is('{', 1) || is('(', 1))) return [tryStmt('try')]; break;
        case 'break': {
          p++;
          if (peek().t === 'id' && peek().line === tk.line && !is('}')) p++; // label
          if (is(';')) p++;
          const top = ctx[ctx.length - 1];
          return [E.jump(top === 'switch' ? 'break' : 'leave')];
        }
        case 'continue': { p++; if (peek().t === 'id' && peek().line === tk.line) p++; if (is(';')) p++; return [E.jump('continue')]; }
        case 'return': case 'throw': case 'goto': {
          p++;
          if ((tk.v === 'return') && (is('}') || is(';') || peek().line > tk.line && d.asi)) { if (is(';')) p++; return [E.jump('return')]; }
          const [a, b] = untilEnd();
          return [E.jump((tk.v + ' ' + text(a, b)).trim())];
        }
        case 'else': case 'case': case 'default': case 'catch': case 'finally':
          throw new NsdError(`unexpected "${tk.v}"`, tk.line);
        default:
          if (d.labels && peek(1).v === ':' && peek(1).t === 'op' && !['public', 'private', 'protected'].includes(tk.v) && dialect !== 'kotlin' && dialect !== 'swift') { p += 2; return []; }
      }
    }
    const [a, b] = untilEnd();
    if (a === b) { if (p < N && !is('}')) p++; return []; }
    return simple(a, b);
  }

  // ---- top level
  const roots = [], globals = [], main = [];
  if (!hasDefs && !d.script) {
    const b = [];
    while (p < N) { if (is('}')) throw new NsdError('unexpected "}"', peek().line); b.push(...stmt()); }
    return [E.root('program', opts.title || '', b)];
  }

  function headerTitle(a, nameIdx, end, prefix) {
    // drop modifiers / annotations / function keyword at the start
    let s = a;
    while (s < nameIdx && (MODIFIERS.has(T[s].v) || T[s].v === d.funcKw || (T[s].v === '@'))) {
      if (T[s].v === '@') { s += 2; if (T[s] && T[s].v === '(') s = mc(s); continue; }
      s++;
    }
    let pre = s < nameIdx ? src.slice(T[s].s, T[nameIdx].s) : '';
    let post = src.slice(T[nameIdx].s, T[end - 1].e);
    return collapseWs(pre + prefix + post).replace(/\s*\)\s*$/, ')');
  }

  function topLevel(prefix, inContainer) {
    while (p < N && !(inContainer && is('}'))) {
      skipAnnotations();
      if (p >= N || (inContainer && is('}'))) break;
      if (is(';') || is(',')) { p++; continue; }
      const a = p;
      const t0 = peek();
      // access labels "public:"
      if (t0.t === 'id' && is(':', 1) && ['public', 'private', 'protected', 'signals', 'slots'].includes(t0.v)) { p += 2; continue; }
      if (t0.t === 'id' && IMPORT_KW.has(t0.v) && !(t0.v === 'using' && is('(', 1)) && !(t0.v === 'extern' && peek(1).t === 'str' && is('{', 2))) {
        if (t0.v === 'namespace') { /* handled below */ } else { untilEnd(); continue; }
      }
      if (t0.t === 'id' && t0.v === 'extern' && peek(1).t === 'str' && is('{', 2)) { p += 3; topLevel(prefix, true); expect('}'); continue; }
      // script statements
      if (d.script && !inContainer && t0.t === 'id' && STMT_KW.has(t0.v) && !['default', 'case', 'catch', 'finally', 'else', 'in', 'is', 'as'].includes(t0.v)) {
        main.push(...stmt()); continue;
      }
      // skip modifiers to find container keyword
      let k = p;
      while (T[k] && T[k].t === 'id' && MODIFIERS.has(T[k].v) && !(d.containers || []).includes(T[k].v)) k++;
      const ck = T[k] && T[k].t === 'id' && (d.containers || []).includes(T[k].v) ? T[k].v : null;
      if (ck && !(ck === 'enum' && dialect === 'c')) {
        // container header up to "{" (or ";"/newline -> declaration only)
        let j = k + 1, name = '';
        while (j < N && !(T[j].v === '{' && T[j].t === 'op') && !(T[j].v === ';' && T[j].t === 'op') && !(d.asi && j > k + 1 && T[j].line > T[j - 1].line && T[j].v !== '{')) {
          if (T[j].t === 'id' && !name && !['class', 'struct', 'for', 'where'].includes(T[j].v)) name = T[j].v;
          if (ck === 'impl' && T[j].t === 'id' && T[j].v === 'for' && T[j + 1]) { name = T[j + 1].v; }
          if (isOpen(j) && T[j].v !== '{') j = mc(j); else j++;
        }
        if (T[j] && T[j].v === '{') {
          p = j + 1;
          const isEnum = ck === 'enum' || (T[k - 1] && T[k - 1].v === 'enum');
          if (isEnum && dialect !== 'swift' && dialect !== 'java') { p = mc(j); if (is(';')) p++; continue; }
          const pre = ['namespace', 'mod', 'extern'].includes(ck) || T[k - 1] && T[k - 1].v === 'companion' ? prefix : prefix + (name ? name + '.' : '');
          topLevel(pre, true);
          expect('}'); if (is(';')) p++;
        } else { p = j; if (is(';')) p++; if (!inContainer && d.globals && !d.script) globals.push(E.instr(text(a, j))); }
        continue;
      }
      // scan one declaration
      let j = p, firstParen = -1, eqBeforeParen = false, arrow = false, endBrace = false, exprBody = -1, sawBraceSkip = false;
      while (j < N) {
        const t = T[j];
        if (t.t === 'op') {
          if (t.v === ';') break;
          if (t.v === '}' ) break;
          if (t.v === '=' && firstParen < 0) eqBeforeParen = true;
          if ((t.v === '=>' || (t.v === '=' && firstParen >= 0 && d.funcKw && T[p].v !== 'val' && T[p].v !== 'var')) && firstParen >= 0 && exprBody < 0) { exprBody = j; }
          if (t.v === '=>') arrow = true;
          if (t.v === '(') { if (firstParen < 0) firstParen = j; j = mc(j); continue; }
          if (t.v === '[') { j = mc(j); continue; }
          if (t.v === '{') {
            const isFunc = firstParen >= 0 && (!eqBeforeParen || arrow || (T.slice(p, firstParen).some(x => x.v === 'function'))) && exprBody < 0;
            if (isFunc || (arrow && exprBody >= 0 && T[j - 1].v === '=>')) { endBrace = true; break; }
            j = mc(j); sawBraceSkip = true;
            if (!/^(typedef|struct|union|enum)$/.test(T[p].v)) break;
            continue;
          }
        }
        if (d.asi && j > p && T[j].line > T[j - 1].line && !(T[j - 1].t === 'op' && CONT_END.has(T[j - 1].v)) && !(T[j].t === 'op' && (CONT_START.has(T[j].v) || T[j].v === '{'))) break;
        j++;
      }
      // function name: identifier before the first "(" whose predecessor is not the function keyword
      let nameIdx = -1;
      if (firstParen >= 0) {
        let q = firstParen;
        if (d.funcKw && T[q - 1] && T[q - 1].v === d.funcKw && dialect === 'go') { // receiver
          q = mc(q); while (q < j && T[q].v !== '(') q++;
        }
        let r = q - 1;
        if (T[r] && T[r].v === '>') { let dd = 0; while (r > p) { if (T[r].v === '>') dd++; if (T[r].v === '<') { dd--; if (dd === 0) break; } r--; } r--; }
        if (T[r] && T[r].t === 'id' && !STMT_KW.has(T[r].v)) nameIdx = r;
        if (arrow && eqBeforeParen) { const eq = T.slice(p, firstParen).findIndex(x => x.v === '='); if (eq > 0) nameIdx = p + eq - 1; }
        if (T[r] && T[r].v === 'function' && eqBeforeParen) { const eq = T.slice(p, firstParen).findIndex(x => x.v === '='); if (eq > 0) nameIdx = p + eq - 1; }
        firstParen = q;
      }
      const isFuncDecl = nameIdx >= 0 && (endBrace || exprBody >= 0) &&
        (!d.funcKw || T.slice(p, nameIdx + 1).some(x => x.v === d.funcKw) || (dialect === 'js' && (arrow || eqBeforeParen || inContainer)) || inContainer);
      if (isFuncDecl) {
        const nm = T[nameIdx].v;
        const isMain = /^main$/i.test(nm) && !prefix.replace(/\w+\.$/, '') ? true : /^main$/i.test(nm);
        let title;
        if (arrow && eqBeforeParen) title = prefix + nm + text(firstParen, mc(firstParen));
        else title = headerTitle(p, nameIdx, endBrace ? j : exprBody, prefix);
        if (T[nameIdx - 1] && T[nameIdx - 1].v === '=' ) title = prefix + nm + text(firstParen, mc(firstParen));
        let b;
        if (endBrace) {
          p = j + 1; ctx.length = 0; b = stmtList();
          const last = b[b.length - 1];
          if (dialect === 'rust' && last && last.type === 'instr' && T[p - 1] && T[p - 1].v !== ';' && !/^(let|INPUT|OUTPUT)\b/.test(last.text[0])) b[b.length - 1] = E.jump('return ' + last.text.join(' '));
          expect('}');
        }
        else { p = exprBody + 1; const [x, y] = untilEnd(); b = [E.jump('return ' + text(x, y))]; }
        roots.push(E.root(isMain ? 'program' : 'sub', isMain ? (opts.title || prefix + nm) : title, b));
        continue;
      }
      // not a function
      if (inContainer) { p = j; if (is(';')) p++; if (p === a) p++; continue; }
      if (d.script) { p = a; const before = p; main.push(...stmt()); if (p === before) p++; continue; }
      p = j; if (is(';')) p++;
      if (p === a) { p++; continue; }
      const t = text(a, j).replace(/;$/, '');
      if (!t) continue;
      if (firstParen >= 0 && !eqBeforeParen && !sawBraceSkip) continue; // prototype
      if (d.globals) globals.push(E.instr(t.length > 70 ? t.slice(0, 67) + '…' : A(t)));
    }
  }
  topLevel('', false);
  if (main.length) roots.unshift(E.root('program', opts.title || '', main));
  if (globals.length) roots.push(E.root('includable', 'globals', globals));
  if (!roots.length) throw new NsdError('nothing found to draw');
  roots.sort((x, y) => (y.kind === 'program') - (x.kind === 'program'));
  return roots;
}

module.exports = { parseBrace, BRACE_DIALECTS: Object.keys(D) };
