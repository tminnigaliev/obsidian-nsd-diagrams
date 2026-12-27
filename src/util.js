// Shared helpers for all parsers.

const ARROW = '←';

// Element constructors (the diagram model).
const E = {
  root: (kind, title, body) => ({ type: 'root', kind, title, body }),
  instr: (text) => ({ type: 'instr', text: lines(text) }),
  call: (text) => ({ type: 'call', text: lines(text) }),
  jump: (text) => ({ type: 'jump', text: lines(text) }),
  alt: (cond, yes, no) => ({ type: 'if', text: lines(cond), yes: yes || [], no: no || [] }),
  kase: (disc, branches, hasDefault) => ({ type: 'case', text: lines(disc), branches, hasDefault }),
  loop: (kind, text, body) => ({ type: kind, text: lines(text), body: body || [] }), // for|foreach|while
  repeat: (text, body) => ({ type: 'repeat', text: lines(text), body: body || [] }),
  forever: (body) => ({ type: 'forever', body: body || [] }),
  parallel: (threads) => ({ type: 'parallel', threads }),
  tryc: (body, catchText, catchBody, fin) =>
    ({ type: 'try', body: body || [], catchText: catchText || '', catchBody: catchBody || [], fin: fin || null }),
};

function lines(t) {
  if (Array.isArray(t)) return t;
  return String(t == null ? '' : t).split('\n');
}

class NsdError extends Error {
  constructor(msg, line) { super(line ? `line ${line}: ${msg}` : msg); this.line = line; }
}

// Scan a string and call cb(i, ch) only for characters at bracket depth 0 and outside strings.
// quotes: string of quote characters. Returns nothing; cb may return true to stop.
function scanTop(s, cb, quotes = '"\'') {
  let depth = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '\\') { i++; continue; }
      if (c === q) q = null;
      continue;
    }
    if (quotes.includes(c)) { q = c; continue; }
    if ('([{'.includes(c)) { depth++; continue; }
    if (')]}'.includes(c)) { depth--; continue; }
    if (depth === 0 && cb(i, c)) return;
  }
}

// Split s at top-level occurrences of any char in seps.
function splitTop(s, seps, quotes) {
  const out = []; let last = 0;
  scanTop(s, (i, c) => { if (seps.includes(c)) { out.push(s.slice(last, i)); last = i + 1; } }, quotes);
  out.push(s.slice(last));
  return out;
}

// Index of the first top-level plain assignment "=" (not ==, <=, >=, !=, ~=, +=, :=, ...), or -1.
function findAssign(s, quotes) {
  let idx = -1;
  scanTop(s, (i, c) => {
    if (c !== '=') return false;
    const p = s[i - 1] || '', n = s[i + 1] || '';
    if (n === '=' || '=<>!~:+-*/%&|^.'.includes(p) && p !== '') return false;
    idx = i; return true;
  }, quotes);
  return idx;
}

// "x = y" -> "x ← y" (only when arrows are on).
function convAssign(s, opts, quotes) {
  if (!opts.arrows) return s;
  const i = findAssign(s, quotes);
  if (i < 0) return s;
  return s.slice(0, i).trimEnd() + ' ' + ARROW + ' ' + s.slice(i + 1).trimStart();
}

// Structorizer texts: "<-" and ":=" are assignments.
function arrowize(s, opts) {
  if (!opts.arrows) return s;
  return s.replace(/\s*(<-|:=)\s*/g, ' ' + ARROW + ' ');
}

const isInt = (s) => /^[+-]?\d+$/.test(String(s).trim());

// b - 1 (or b + 1) as nice text.
function offsetExpr(b, d) {
  b = String(b).trim();
  if (isInt(b)) return String(parseInt(b, 10) + d);
  const m = b.match(/^(.*?)\s*([+-])\s*(\d+)$/);
  if (m) {
    const v = (m[2] === '-' ? -1 : 1) * parseInt(m[3], 10) + d;
    if (v === 0) return m[1];
    return `${m[1]} ${v < 0 ? '-' : '+'} ${Math.abs(v)}`;
  }
  const simple = /^[\w.\[\]()]+$/.test(b);
  const bb = simple ? b : `(${b})`;
  return d < 0 ? `${bb} - ${-d}` : `${bb} + ${d}`;
}

function forText(v, from, to, step, opts) {
  const a = opts.arrows ? ` ${ARROW} ` : ' <- ';
  let t = `for ${v}${a}${String(from).trim()} to ${String(to).trim()}`;
  if (step != null && String(step).trim() !== '1' && String(step).trim() !== '+1') t += ` by ${String(step).trim()}`;
  return t;
}

const collapseWs = (s) => s.replace(/\s+/g, ' ').trim();

module.exports = { ARROW, E, lines, NsdError, scanTop, splitTop, findAssign, convAssign, arrowize, isInt, offsetExpr, forText, collapseWs };
