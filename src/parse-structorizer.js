// Structorizer-style pseudocode: one element per line, blocks closed with "end".
// The keywords come from keywords.js (English, Deutsch, Français, Español, Nederlands, Русский, Українська).
//
//   program Name            | sub name(a, b) | includable Name     (optional header)
//   INPUT x / OUTPUT x / x <- 5 / a := b      instruction
//   if COND [then] ... [elif COND] ... [else] ... end
//   case EXPR [of] / when V1, V2 / default ... end
//   for i <- 1 to 10 [by 2] ... end    foreach x in L ... end
//   while COND ... end    repeat ... until COND    loop ... end
//   call proc(a)    leave | return x | exit 0 | throw "msg"
//   parallel / thread ... / thread ... / end
//   try ... catch e ... finally ... end
//   // comment -> tooltip of the next element;  line ending with "\" continues in the same box
//   trailing {#ffcc00} gives the element a colour

const { E, NsdError, arrowize } = require('./util');
const { table } = require('./keywords');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const B = '(?![\\p{L}\\p{N}_])'; // Unicode word end
function alt(list) {
  return '(?:' + [...new Set(list)].sort((a, b) => b.length - a.length).map(w => esc(w).replace(/ /g, '\\s+')).join('|') + ')' + B;
}
const re = (s) => new RegExp(s, 'iu');

function compile(K) {
  const R = {};
  R.END = re(`^${alt(K.end)}(?:\\s+[\\p{L}]+)?\\s*;?$`);
  R.BLOCK_STOP = re(`^${alt(K.end)}`);
  R.IF = re(`^${alt(K.if)}\\s*(.*?)(?:\\s+${alt(K.then)})?\\s*:?$`);
  R.ELIF = re(`^${alt(K.elif)}\\s*(.*?)(?:\\s+${alt(K.then)})?\\s*:?$`);
  R.ELSE = re(`^${alt(K.else)}`);
  R.IF_STOP = re(`^(?:${alt(K.elif)}|${alt(K.else)}|${alt(K.end)})`);
  R.CASE = re(`^${alt(K.case)}\\s+(.*?)(?:\\s+${alt(K.of)})?\\s*:?$`);
  R.FOREACH = re(`^${alt(K.foreach)}\\s*(.*?)(?:\\s+${alt(K.do)})?\\s*:?$`);
  R.FOR = re(`^${alt(K.for)}\\s*(.*?)(?:\\s+${alt(K.do)})?\\s*:?$`);
  R.IN = re(`(?:^|\\s)${alt(K.in)}`);
  R.WHILE = re(`^${alt(K.while)}\\s*(.*?)(?:\\s+${alt(K.do)})?\\s*:?$`);
  R.REPEAT = re(`^${alt(K.repeat)}\\s*:?$`);
  R.DO = re(`^do\\s*:?$`);
  R.UNTIL = re(`^${alt(K.until)}`);
  R.WHILE_FOOT = re(`^(?:loop\\s+)?${alt(K.while)}`);
  R.LOOP = re(`^${alt(K.loop)}\\s*:?$`);
  R.PARALLEL = re(`^${alt(K.parallel)}\\s*:?$`);
  R.THREAD = re(`^(?:${alt(K.thread)}|---+)\\s*:?`);
  R.TRY = re(`^${alt(K.try)}\\s*:?$`);
  R.CATCH = re(`^${alt(K.catch)}\\s*(.*?)\\s*:?$`);
  R.FINALLY = re(`^${alt(K.finally)}\\s*:?$`);
  R.CALL = re(`^${alt(K.call)}\\s+(.*)$`);
  R.JUMP = re(`^${alt(K.jumps)}`);
  R.DEFAULT = re(`^${alt(K.default)}\\s*:?$`);
  R.WHEN = re(`^${alt(K.when.concat(['case']))}\\s*(.*?)\\s*:?$`);
  R.WHEN_STOP = re(`^(?:${alt(K.when)}|${alt(K.default)}|${alt(K.end)})`);
  R.STRAY = re(`^(?:${alt(K.until)}|${alt(K.catch)}|${alt(K.finally)}|${alt(K.thread)}|${alt(K.default.filter(w => !K.else.includes(w)))})`);
  R.HEADER = re(`^(${alt(K.program)}|${alt(K.sub)}|${alt(K.includable)})\\s*(.*?)\\s*:?$`);
  R.HEADER_START = re(`^(?:${alt(K.program)}|${alt(K.sub)}|${alt(K.includable)})`);
  R.PROGRAM = re(`^${alt(K.program)}$`);
  R.INCL = re(`^${alt(K.includable)}$`);
  R.KW = re(`^(?:${alt([].concat(K.if, K.for, K.foreach, K.while, K.repeat, K.loop, K.parallel, K.try, K.thread, K.call, K.case, ['do']))})`);
  R.STEP = re(`\\s${alt(['step'])}\\s`);
  return R;
}
const CACHE = new WeakMap(); // keyword table -> compiled regexes (tables are rebuilt when profiles change)

function parseStructorizer(src, opts, lang = 'eng') {
  const K = table(lang);
  let R = CACHE.get(K);
  if (!R) { R = compile(K); CACHE.set(K, R); }

  // 1. Physical -> logical lines.
  const raw = src.split(/\r?\n/);
  const L = [];
  let pendingComment = [];
  for (let i = 0; i < raw.length; i++) {
    let t = raw[i].trim();
    const no = i + 1;
    if (!t) continue;
    if (t.startsWith('//')) { pendingComment.push(t.slice(2).trim()); continue; }
    const textLines = [];
    while (t.endsWith('\\') && i + 1 < raw.length) {
      textLines.push(t.slice(0, -1).trimEnd());
      t = raw[++i].trim();
    }
    textLines.push(t);
    let color = null;
    const last = textLines.length - 1;
    const cm = textLines[last].match(/\s*\{#([0-9a-fA-F]{6})\}\s*$/);
    if (cm) { color = '#' + cm[1]; textLines[last] = textLines[last].slice(0, cm.index); }
    L.push({ text: textLines, first: textLines[0], no, color, comment: pendingComment.length ? pendingComment.join('\n') : null });
    pendingComment = [];
  }

  // 2. Recursive descent over logical lines.
  let p = 0;
  const roots = [];
  const deco = (el, ln) => { if (ln.color) el.color = ln.color; if (ln.comment) el.comment = ln.comment; return el; };
  const A = (s) => arrowize(s, opts);
  const noDo = (f) => f.replace(new RegExp(`\\s+${alt(K.do)}\\s*:?$|\\s*:$`, 'iu'), '');

  function seq(stop) {
    const out = [];
    while (p < L.length) {
      if (stop && stop.test(L[p].first)) return out;
      out.push(...stmt());
    }
    return out;
  }
  function expectEnd(what, startNo) {
    if (p >= L.length) throw new NsdError(`"${what}" opened here is never closed with "end"`, startNo);
    if (R.END.test(L[p].first)) { p++; return; }
    throw new NsdError(`expected "end" for "${what}" (line ${startNo})`, L[p].no);
  }

  function stmt() {
    const ln = L[p], f = ln.first;
    let m;
    if ((m = f.match(R.IF))) { p++; return [deco(ifRest(m[1], ln.no), ln)]; }
    if ((m = f.match(R.CASE)) && m[1]) { p++; return [deco(caseRest(m[1], ln.no), ln)]; }
    if (R.FOREACH.test(f)) {
      p++; const body = seq(R.BLOCK_STOP); expectEnd('foreach', ln.no);
      return [deco(E.loop('foreach', noDo(f), body), ln)];
    }
    if ((m = f.match(R.FOR))) {
      p++; const body = seq(R.BLOCK_STOP); expectEnd('for', ln.no);
      const head = m[1];
      const isIn = !/(<-|:=|=)/.test(head) && R.IN.test(head);
      let t = noDo(f);
      if (!K.lang) t = t.replace(R.STEP, ' by ');
      return [deco(E.loop(isIn ? 'foreach' : 'for', isIn ? t : A(t), body), ln)];
    }
    if (R.WHILE.test(f)) {
      p++; const body = seq(R.BLOCK_STOP); expectEnd('while', ln.no);
      return [deco(E.loop('while', noDo(f), body), ln)];
    }
    if (R.REPEAT.test(f) || R.DO.test(f)) {
      const isDo = R.DO.test(f) && !R.REPEAT.test(f);
      p++;
      const body = seq(isDo ? R.WHILE_FOOT : R.UNTIL);
      if (p >= L.length) throw new NsdError(`"${f}" needs a closing "${isDo ? K.while[0] : K.until[0]} …" line`, ln.no);
      const foot = L[p]; p++;
      return [deco(E.repeat(foot.first.replace(/^loop\s+/i, ''), body), ln)];
    }
    if (R.LOOP.test(f)) {
      p++; const body = seq(R.BLOCK_STOP); expectEnd('loop', ln.no);
      return [deco(E.forever(body), ln)];
    }
    if (R.PARALLEL.test(f)) {
      p++;
      const threads = [];
      const TSTOP = { test: (x) => R.THREAD.test(x) || R.BLOCK_STOP.test(x) };
      while (p < L.length && !R.BLOCK_STOP.test(L[p].first)) {
        if (R.THREAD.test(L[p].first)) p++;
        threads.push(seq(TSTOP));
      }
      expectEnd('parallel', ln.no);
      return [deco(E.parallel(threads.length ? threads : [[]]), ln)];
    }
    if (R.TRY.test(f)) {
      p++;
      const body = seq({ test: (x) => R.CATCH.test(x) || R.FINALLY.test(x) || R.BLOCK_STOP.test(x) });
      let catchText = '', catchBody = [], fin = null;
      if (p < L.length && (m = L[p].first.match(R.CATCH))) {
        catchText = m[1]; p++;
        catchBody = seq({ test: (x) => R.FINALLY.test(x) || R.BLOCK_STOP.test(x) });
      }
      if (p < L.length && R.FINALLY.test(L[p].first)) { p++; fin = seq(R.BLOCK_STOP); }
      expectEnd('try', ln.no);
      return [deco(E.tryc(body, catchText, catchBody, fin), ln)];
    }
    if ((m = f.match(R.CALL))) {
      p++;
      const t = ln.text.slice(); t[0] = m[1];
      return [deco(E.call(t.map(A)), ln)];
    }
    if (R.JUMP.test(f)) { p++; return [deco(E.jump(ln.text.map(A)), ln)]; }
    if (R.BLOCK_STOP.test(f) || R.IF_STOP.test(f) || R.STRAY.test(f)) throw new NsdError(`unexpected "${f}"`, ln.no);
    p++;
    return [deco(E.instr(ln.text.map(A)), ln)];
  }

  function ifRest(cond, startNo) {
    const yes = seq(R.IF_STOP);
    if (p >= L.length) throw new NsdError(`"${K.if[0]}" is never closed with "${K.end[0]}"`, startNo);
    const f = L[p].first; let m;
    if ((m = f.match(R.ELIF))) {
      const ln = L[p]; p++;
      return E.alt(cond, yes, [deco(ifRest(m[1], ln.no), ln)]); // shares the "end"
    }
    let no = [];
    if (R.ELSE.test(f)) { p++; no = seq(R.BLOCK_STOP); }
    expectEnd(K.if[0], startNo);
    return E.alt(cond, yes, no);
  }

  function caseRest(disc, startNo) {
    const STOP = { test: (f) => R.WHEN_STOP.test(f) || /^case\b.*:$/i.test(f) || (/^[^:]+:$/.test(f) && !R.KW.test(f)) };
    const branches = []; let hasDefault = false;
    while (p < L.length && !R.BLOCK_STOP.test(L[p].first)) {
      const f = L[p].first; let m, label, isDef = false;
      if (R.DEFAULT.test(f)) { isDef = true; label = f.replace(/\s*:$/, ''); }
      else if ((m = f.match(R.WHEN))) label = m[1];
      else if ((m = f.match(/^(.+?)\s*:$/))) label = m[1];
      else throw new NsdError(`expected "${K.when[0]} …" or "${K.default[0]}" inside "${K.case[0]}", got "${f}"`, L[p].no);
      p++;
      if (isDef && /^else$/i.test(label)) label = 'default';
      const body = seq(STOP);
      if (isDef) hasDefault = true;
      branches.push({ label, body, isDefault: isDef });
    }
    expectEnd(K.case[0], startNo);
    const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
    return E.kase(disc, rest.concat(def.slice(0, 1)), hasDefault);
  }

  const TOP_STOP = { test: (f) => R.END.test(f) || R.HEADER_START.test(f) };
  while (p < L.length) {
    const ln = L[p], f = ln.first;
    let kind = 'program', title = opts.title || '';
    let m;
    if ((m = f.match(R.HEADER))) {
      kind = R.PROGRAM.test(m[1]) ? 'program' : (R.INCL.test(m[1]) ? 'includable' : 'sub');
      title = m[2] || (opts.title || '');
      p++;
    } else if (R.END.test(f) && roots.length) { p++; continue; }
    const body = seq(TOP_STOP);
    if (p < L.length && R.END.test(L[p].first)) p++; // optional "end" of the routine
    roots.push(E.root(kind, title, body));
    if (p < L.length && !R.HEADER_START.test(L[p].first) && !R.END.test(L[p].first)) {
      throw new NsdError(`unexpected "${L[p].first}"`, L[p].no);
    }
  }
  if (!roots.length) roots.push(E.root('program', opts.title || '', []));
  roots.forEach(r => { r.labels = K.labels; });
  return roots;
}

module.exports = { parseStructorizer };
