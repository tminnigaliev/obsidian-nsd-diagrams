// Lua (subset) -> NSD model.
const { E, NsdError, splitTop, convAssign, forText, collapseWs } = require('./util');
const { tokenize, matchClose } = require('./lexer');

const OPS = ['...', '..', '==', '~=', '<=', '>=', '::', '//', '<<', '>>'];
const ENDERS = new Set(['end', 'else', 'elseif', 'until']);
const STARTERS = new Set(['if', 'while', 'for', 'repeat', 'function', 'local', 'return', 'break', 'goto', 'do']);

function parseLua(src, opts) {
  const T = tokenize(src, { lineComments: ['--'], blockComments: [['--[[', ']]'], ['--[==[', ']==]'], ['--[=[', ']=]']], quotes: '"\'', ops: OPS });
  let p = 0; const N = T.length;
  const peek = (k = 0) => T[p + k] || { t: 'eof', v: '', line: N ? T[N - 1].line : 1 };
  const is = (v, k = 0) => { const t = peek(k); return t.t !== 'str' && t.v === v; };
  const expect = (v) => { if (!is(v)) throw new NsdError(`expected "${v}" but found "${peek().v || 'end of text'}"`, peek().line); return T[p++]; };
  const text = (a, b) => (a >= b ? '' : collapseWs(src.slice(T[a].s, T[b - 1].e)));
  const isOpen = (i) => T[i] && T[i].t === 'op' && '([{'.includes(T[i].v);
  const mc = (i) => matchClose(T, i);
  const A = (s) => convAssign(s, opts);
  const CONT = new Set(['=', '+', '-', '*', '/', '%', '^', '..', ',', '==', '~=', '<', '>', '<=', '>=', 'and', 'or', 'not', '.', ':', '(', '[', '{']);

  const defined = new Set();
  for (let i = 0; i + 1 < N; i++) if (T[i].v === 'function' && T[i + 1].t === 'id') {
    let j = i + 1; while (T[j + 1] && (T[j + 1].v === '.' || T[j + 1].v === ':')) j += 2; defined.add(T[j].v);
  }

  // expression statement: up to newline (unless continued), ';' or a block word
  function exprStmt() {
    const a = p;
    while (p < N) {
      const t = T[p];
      if (t.t === 'op' && t.v === ';') break;
      if (t.t === 'id' && (ENDERS.has(t.v) || (p > a && STARTERS.has(t.v) && t.v !== 'function'))) break;
      if (p > a && t.line > T[p - 1].line && !CONT.has(T[p - 1].v) && !(t.t === 'op' && ['.', ':', '..', '(' ].includes(t.v) && false)) break;
      if (t.t === 'id' && t.v === 'function' && p > a) { // anonymous function in an expression: skip to its end
        p = skipFunction(p); continue;
      }
      if (isOpen(p)) p = mc(p); else p++;
    }
    const b = p; if (is(';')) p++;
    return [a, b];
  }
  function skipFunction(i) { // from 'function' to matching 'end'
    // openers: function, if, do (also of while/for), repeat;  closers: end, until
    let depth = 0;
    for (let j = i; j < N; j++) {
      const v = T[j].t === 'id' ? T[j].v : '';
      if (v === 'function' || v === 'if' || v === 'do' || v === 'repeat') depth++;
      if (v === 'end' || v === 'until') { depth--; if (depth === 0) return j + 1; }
    }
    return N;
  }

  function seq(stops) {
    const out = [];
    while (p < N && !stops.some(s => is(s))) {
      const before = p;
      out.push(...stmt());
      if (p === before) p++;
    }
    return out;
  }
  function until(word) { const a = p; while (p < N && !is(word)) { if (isOpen(p)) p = mc(p); else p++; } const t = text(a, p); expect(word); return t; }

  function ifRest() {
    const c = until('then');
    const yes = seq(['elseif', 'else', 'end']);
    if (is('elseif')) { p++; return E.alt(c, yes, [ifRest()]); }
    let no = [];
    if (is('else')) { p++; no = seq(['end']); }
    expect('end');
    return E.alt(c, yes, no);
  }

  const roots = [];
  function funcDef(local) {
    p++; // function
    const a = p;
    while (p < N && !is('(')) p++;
    const name = text(a, p);
    const params = text(p, mc(p)); p = mc(p);
    const body = seq(['end']); expect('end');
    roots.push(E.root('sub', name.replace(/:/, '.') + params, body));
    void local;
  }

  function stmt() {
    const t = peek();
    if (t.t === 'op' && t.v === ';') { p++; return []; }
    if (t.t === 'op' && t.v === '::') { p += 3; return []; } // ::label::
    switch (t.t === 'id' ? t.v : '') {
      case 'if': p++; return [ifRest()];
      case 'while': { p++; const c = until('do'); const b = seq(['end']); expect('end');
        return [/^(true|1)$/.test(c) ? E.forever(b) : E.loop('while', 'while ' + c, b)]; }
      case 'repeat': { p++; const b = seq(['until']); expect('until'); const [a, e] = exprStmt(); return [E.repeat('until ' + text(a, e), b)]; }
      case 'for': {
        p++; const h = until('do'); const b = seq(['end']); expect('end'); let m;
        if ((m = h.match(/^(\w+)\s*=\s*(.+)$/))) {
          const parts = splitTop(m[2], ',').map(s => s.trim());
          return [E.loop('for', forText(m[1], parts[0], parts[1], parts[2] || null, opts), b)];
        }
        if ((m = h.match(/^(.+?)\s+in\s+(.+)$/))) return [E.loop('foreach', `foreach ${m[1]} in ${m[2]}`, b)];
        return [E.loop('for', 'for ' + h, b)];
      }
      case 'do': { p++; const b = seq(['end']); expect('end'); return b; }
      case 'function': funcDef(false); return [];
      case 'local': if (is('function', 1)) { p++; funcDef(true); return []; } break;
      case 'return': {
        p++;
        if (is('end') || is('else') || is('elseif') || is('until') || peek().t === 'eof' || is(';')) { if (is(';')) p++; return [E.jump('return')]; }
        const [a, e] = exprStmt(); return [E.jump(('return ' + text(a, e)).trim())];
      }
      case 'break': p++; return [E.jump('leave')];
      case 'goto': p += 2; return [E.jump('goto ' + T[p - 1].v)];
    }
    if (t.t === 'id' && ENDERS.has(t.v)) throw new NsdError(`unexpected "${t.v}"`, t.line);
    const [a, e] = exprStmt();
    if (a === e) return [];
    return simple(text(a, e));
  }

  function simple(s) {
    let m;
    if ((m = s.match(/^(print|io\.write)\s*\((.*)\)$/))) return [E.instr(('OUTPUT ' + m[2]).trim())];
    if ((m = s.match(/^(local\s+)?([\w.,\s\[\]]+?)\s*=\s*(tonumber\s*\(\s*)?io\.read\s*\((.*?)\)\s*\)?$/))) return [E.instr('INPUT ' + m[2].trim())];
    if ((m = s.match(/^error\s*\((.*)\)$/))) return [E.jump('throw ' + m[1])];
    if ((m = s.match(/^os\.exit\s*\((.*)\)$/))) return [E.jump(('exit ' + m[1]).trim())];
    const cm = s.match(/^(?:(?:local\s+)?[\w.,\s]+=\s*)?([\w.:]+)\s*\(/);
    if (cm && defined.has(cm[1].split(/[.:]/).pop())) return [E.call(A(s))];
    return [E.instr(A(s))];
  }

  const main = seq([]);
  if (main.length) roots.unshift(E.root('program', opts.title || '', main));
  if (!roots.length) roots.push(E.root('program', opts.title || '', []));
  return roots;
}

module.exports = { parseLua };
