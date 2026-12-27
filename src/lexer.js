// Generic configurable tokenizer.
// cfg: { lineComments: ['//'], blockComments: [['/*','*/']], quotes: '"\'', backtick: bool,
//        doubledQuote: bool (Pascal/BASIC 'it''s'), escapes: bool, preprocessor: bool ('#' lines),
//        strictChar: bool (Rust: ' only for 'x' char literals), ops: [...], caseInsensitive: bool }
// Token: { t: 'id'|'num'|'str'|'op', v, lv (lower-case v), s, e, line }

const DEFAULT_OPS = ['>>>=', '<<=', '>>=', '===', '!==', '...', '..=', '..<', '>>>', '**=', '->', '=>', '++', '--', '&&', '||', '==', '!=', '<=', '>=',
  '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<', '>>', '::', ':=', '..', '?.', '?:', '!!', '**'];

const ID_START = /[\p{L}_$]/u, ID_PART = /[\p{L}\p{N}_$]/u;

function tokenize(src, cfg = {}) {
  const lineComments = cfg.lineComments || ['//'];
  const blockComments = cfg.blockComments || [['/*', '*/']];
  const quotes = cfg.quotes == null ? '"\'' : cfg.quotes;
  const ops = (cfg.ops || DEFAULT_OPS).slice().sort((a, b) => b.length - a.length);
  const toks = [];
  let i = 0, line = 1, bol = true;
  const n = src.length;
  const count = (a, b) => { for (let k = a; k < b; k++) if (src[k] === '\n') line++; };
  outer:
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; bol = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
    if (cfg.preprocessor && c === '#' && bol) {
      while (i < n && src[i] !== '\n') { if (src[i] === '\\' && src[i + 1] === '\n') { i++; line++; } i++; }
      continue;
    }
    bol = false;
    for (const [o, cl] of blockComments) {
      if (src.startsWith(o, i)) {
        const j = src.indexOf(cl, i + o.length);
        const end = j < 0 ? n : j + cl.length;
        count(i, end); i = end; continue outer;
      }
    }
    for (const lc of lineComments) {
      if (src.startsWith(lc, i) && (!cfg.lineCommentNeedsWord || !ID_PART.test(src[i + lc.length] || ''))) {
        while (i < n && src[i] !== '\n') i++;
        continue outer;
      }
    }
    const s = i, l0 = line;
    if ((quotes.includes(c) || (cfg.backtick && c === '`'))) {
      if (cfg.strictChar && c === "'" && !/^'(\\.[^']*|[^'\\])'/.test(src.slice(i, i + 12))) {
        // Rust lifetime / label: treat as an identifier-like token
        i++; while (i < n && ID_PART.test(src[i])) i++;
        toks.push({ t: 'id', v: src.slice(s, i), lv: src.slice(s, i), s, e: i, line: l0 }); continue;
      }
      i++;
      while (i < n) {
        if (src[i] === '\\' && cfg.escapes !== false) { i += 2; continue; }
        if (src[i] === c) {
          if (cfg.doubledQuote && src[i + 1] === c) { i += 2; continue; }
          break;
        }
        if (src[i] === '\n') { if (c !== '`' && !cfg.multilineStrings) break; line++; }
        i++;
      }
      i = Math.min(n, i + 1);
      toks.push({ t: 'str', v: src.slice(s, i), lv: src.slice(s, i), s, e: i, line: l0 }); continue;
    }
    if (ID_START.test(c)) {
      i++; while (i < n && ID_PART.test(src[i])) i++;
      const v = src.slice(s, i);
      toks.push({ t: 'id', v, lv: v.toLowerCase(), s, e: i, line: l0 }); continue;
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || '') && !(toks.length && toks[toks.length - 1].v === '.'))) {
      i++;
      while (i < n && /[\w.]/.test(src[i])) {
        if (src[i] === '.' && src[i + 1] === '.') break; // range 1..10
        i++;
      }
      toks.push({ t: 'num', v: src.slice(s, i), lv: src.slice(s, i), s, e: i, line: l0 }); continue;
    }
    const op = ops.find(o => src.startsWith(o, i));
    const v = op || c;
    i += v.length;
    toks.push({ t: 'op', v, lv: v, s, e: i, line: l0 });
  }
  return toks;
}

// Index after the bracket that closes T[i] (one of ( [ {).
function matchClose(T, i) {
  const open = T[i].v, close = { '(': ')', '[': ']', '{': '}' }[open];
  let d = 0;
  for (let j = i; j < T.length; j++) {
    if (T[j].t !== 'op') continue;
    if (T[j].v === open) d++;
    else if (T[j].v === close) { d--; if (d === 0) return j + 1; }
  }
  const { NsdError } = require('./util');
  throw new NsdError(`unclosed "${open}"`, T[i].line);
}

module.exports = { tokenize, matchClose, DEFAULT_OPS };
