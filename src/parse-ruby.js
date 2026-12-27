// Ruby (subset) -> NSD model.
const { E, NsdError, splitTop, convAssign, forText, offsetExpr, scanTop } = require('./util');

// logical lines: comments removed, continuations joined, ';' split
function statements(src) {
  const raw = src.split(/\r?\n/);
  const out = [];
  let buf = '', bufNo = 0, inDoc = false;
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    if (/^=begin\b/.test(r)) { inDoc = true; continue; }
    if (inDoc) { if (/^=end\b/.test(r)) inDoc = false; continue; }
    let code = stripComment(r).trimEnd();
    if (!buf) bufNo = i + 1;
    buf += (buf ? ' ' : '') + code.trim();
    if (/(\\|,|\+|-|\*|\/|&&|\|\||\band|\bor|=|\(|\[|\{|\.)$/.test(buf) && !/\|\s*$/.test(code) && i + 1 < raw.length) {
      if (buf.endsWith('\\')) buf = buf.slice(0, -1);
      continue;
    }
    if (unbalanced(buf) && i + 1 < raw.length) continue;
    for (const s of splitTop(buf, ';')) if (s.trim()) out.push({ t: s.trim(), no: bufNo });
    buf = '';
  }
  if (buf.trim()) out.push({ t: buf.trim(), no: bufNo });
  return out;
}
function stripComment(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c;
    else if (c === '#' && line[i + 1] !== '{') return line.slice(0, i);
  }
  return line;
}
function unbalanced(s) { let d = 0; scanTop(s, () => false); for (const c of s.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '')) { if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; } return d > 0; }

function parseRuby(src, opts) {
  const S = statements(src);
  let p = 0;
  const A = (t) => convAssign(t, opts);
  const defined = new Set(S.map(s => (s.t.match(/^def\s+(?:self\.)?(\w+[?!]?)/) || [])[1]).filter(Boolean));
  const roots = [];
  const kw = (re) => p < S.length && re.test(S[p].t);
  const END = /^end$/;

  function seq(stop) {
    const out = [];
    while (p < S.length && !stop.test(S[p].t)) out.push(...stmt());
    return out;
  }
  function expectEnd(what, no) {
    if (p < S.length && END.test(S[p].t)) { p++; return; }
    throw new NsdError(`"${what}" is never closed with "end"`, no);
  }
  // end with an optional modifier: "end while cond" / "end until cond"
  function endModifier() {
    if (p < S.length) { const m = S[p].t.match(/^end\s+(while|until)\s+(.+)$/); if (m) { p++; return m; } }
    return null;
  }

  function blockLoop(head, body) { // "<recv>.each do |x|", "n.times do |i|", …
    let m;
    const vars = (head.match(/\|([^|]*)\|\s*$/) || [])[1];
    const v = vars ? vars.trim() : '';
    const call = head.replace(/\s*(do|\{)\s*(\|[^|]*\|)?\s*$/, '').trim();
    if ((m = call.match(/^(.+?)\.times$/))) return E.loop('for', forText(v || 'i', '0', offsetExpr(m[1], -1), null, opts), body);
    if ((m = call.match(/^(.+?)\.upto\((.+)\)$/))) return E.loop('for', forText(v || 'i', m[1], m[2], null, opts), body);
    if ((m = call.match(/^(.+?)\.downto\((.+)\)$/))) return E.loop('for', forText(v || 'i', m[1], m[2], '-1', opts), body);
    if ((m = call.match(/^(.+?)\.step\((.+?),\s*(.+)\)$/))) return E.loop('for', forText(v || 'i', m[1], m[2], m[3], opts), body);
    if ((m = call.match(/^\(?(.+?)\s*(\.\.\.?)\s*(.+?)\)?\.each$/))) return E.loop('for', forText(v || 'i', m[1], m[2] === '...' ? offsetExpr(m[3], -1) : m[3], null, opts), body);
    if (/^loop$/.test(call)) return E.forever(body);
    if ((m = call.match(/^(.+?)\.(each|each_with_index|each_char|each_line|each_pair|map|select|each_key|each_value)$/))) return E.loop('foreach', `foreach ${v} in ${m[1]}`, body);
    return null;
  }

  function stmt() {
    const s = S[p]; let t = s.t; let m;
    if ((m = t.match(/^(if|unless)\s+(.+?)(\s+then)?$/))) { p++; return [ifRest(m[1] === 'unless' ? `not (${m[2]})` : m[2], s.no)]; }
    if ((m = t.match(/^(while|until)\s+(.+?)(\s+do)?$/))) {
      p++; const b = seq(END); expectEnd(m[1], s.no);
      if (m[1] === 'while' && /^(true|1)$/.test(m[2])) return [E.forever(b)];
      return [E.loop('while', m[1] === 'while' ? 'while ' + m[2] : `while not (${m[2]})`, b)];
    }
    if ((m = t.match(/^for\s+(.+?)\s+in\s+(.+?)(\s+do)?$/))) {
      p++; const b = seq(END); expectEnd('for', s.no);
      const r = m[2].match(/^\(?(.+?)\s*(\.\.\.?)\s*(.+?)\)?$/);
      if (r && !/\.\./.test(r[3])) return [E.loop('for', forText(m[1], r[1], r[2] === '...' ? offsetExpr(r[3], -1) : r[3], null, opts), b)];
      return [E.loop('foreach', `foreach ${m[1]} in ${m[2]}`, b)];
    }
    if ((m = t.match(/^case(\s+(.+))?$/))) {
      p++;
      const branches = []; let hasDefault = false;
      while (p < S.length && !END.test(S[p].t)) {
        const c = S[p].t; let cm;
        if ((cm = c.match(/^when\s+(.+?)(\s+then\s+(.+))?$/))) {
          p++; const body = cm[3] ? simpleOrMod(cm[3]) : [];
          body.push(...seq(/^(when\b|else$|end$)/));
          branches.push({ label: cm[1], body, isDefault: false });
        } else if (/^else$/.test(c)) {
          p++; hasDefault = true; branches.push({ label: 'else', body: seq(END), isDefault: true });
        } else throw new NsdError(`expected "when" or "else", got "${c}"`, S[p].no);
      }
      expectEnd('case', s.no);
      return [E.kase(m[2] || '', branches, hasDefault)];
    }
    if (/^begin$/.test(t)) {
      p++; const b = seq(/^(rescue\b|ensure$|else$|end\b)/);
      let ct = '', cb = [], fin = null, hasTry = false;
      while (kw(/^rescue\b/)) { hasTry = true; const r = S[p].t.replace(/^rescue\s*/, ''); p++; const rb = seq(/^(rescue\b|ensure$|else$|end\b)/); if (!ct) { ct = r; cb = rb; } else cb.push(...rb); }
      if (kw(/^else$/)) { p++; b.push(...seq(/^(ensure$|end\b)/)); }
      if (kw(/^ensure$/)) { hasTry = true; p++; fin = seq(/^end\b/); }
      const mod = endModifier();
      if (mod) return [E.repeat(mod[1] === 'until' ? 'until ' + mod[2] : 'while ' + mod[2], b)];
      expectEnd('begin', s.no);
      return hasTry ? [E.tryc(b, ct, cb, fin)] : b;
    }
    if ((m = t.match(/^def\s+(?:self\.)?(.+)$/))) {
      p++; const b = seq(/^(end|rescue\b|ensure)$/);
      while (kw(/^(rescue|ensure)\b/)) { p++; seq(END); }
      expectEnd('def', s.no);
      const last = b[b.length - 1]; // Ruby: the last expression is the return value
      if (last && (last.type === 'instr' || last.type === 'call') && !/^(OUTPUT|INPUT)\b/.test(last.text[0]) && !/\u2190|(^|[^=!<>])=([^=]|$)/.test(last.text[0])) b[b.length - 1] = E.jump('return ' + last.text.join(' '));
      let head = m[1].trim();
      if (!/\(/.test(head) && /\s/.test(head)) head = head.replace(/\s+/, '(') + ')';
      roots.push(E.root('sub', (prefix ? prefix + '.' : '') + head, b));
      return [];
    }
    if ((m = t.match(/^(class|module)\s+(\w+)/))) {
      p++; const save = prefix; prefix = (prefix ? prefix + '.' : '') + m[2];
      while (p < S.length && !END.test(S[p].t)) { const before = p; const out = stmt(); void out; if (p === before) p++; }
      expectEnd(m[1], s.no); prefix = save; return [];
    }
    // block loops:  x.each do |v| … end   /   loop do … end
    if (/\bdo(\s*\|[^|]*\|)?$/.test(t)) {
      p++; const b = seq(END); expectEnd('do', s.no);
      const el = blockLoop(t, b);
      return el ? [el] : [E.instr(A(t.replace(/\s*do(\s*\|[^|]*\|)?$/, ''))), ...b];
    }
    // one-line brace block:  arr.each { |x| puts x }
    if ((m = t.match(/^(.+?)\s*\{\s*(\|[^|]*\|)?\s*(.*?)\s*\}$/)) && /\.(each\w*|times|upto|downto|step)$|^loop$/.test(m[1].trim())) {
      p++; const inner = splitTop(m[3], ';').flatMap(x => x.trim() ? simpleOrMod(x.trim()) : []);
      const el = blockLoop(m[1] + ' do ' + (m[2] || ''), inner);
      if (el) return [el];
    }
    if (/^(else|elsif|when|rescue|ensure|end)\b/.test(t)) throw new NsdError(`unexpected "${t}"`, s.no);
    p++;
    return simpleOrMod(t);
  }

  // statement with optional modifier: "x += 1 if c", "retry unless ok", "i += 1 while i < 3"
  function simpleOrMod(t) {
    let mod = null;
    const re = /\s+(if|unless|while|until)\s+/g; let m;
    while ((m = re.exec(t))) {
      const before = t.slice(0, m.index);
      if (balanced(before)) { mod = { kw: m[1], cond: t.slice(m.index + m[0].length), body: before }; break; }
    }
    if (mod && mod.body && !/^\w+\s*=\s*$/.test(mod.body)) {
      const inner = simple(mod.body.trim());
      if (mod.kw === 'if') return [E.alt(mod.cond, inner, [])];
      if (mod.kw === 'unless') return [E.alt(`not (${mod.cond})`, inner, [])];
      if (mod.kw === 'while') return [E.loop('while', 'while ' + mod.cond, inner)];
      return [E.loop('while', `while not (${mod.cond})`, inner)];
    }
    return simple(t);
  }
  function unparen(a) { a = a.trim(); return /^\(.*\)$/.test(a) && balanced(a.slice(1, -1)) ? a.slice(1, -1) : a; }
  function balanced(s) { let d = 0, q = null; for (const c of s) { if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; } return d === 0 && !q; }

  function simple(t) {
    let m;
    if (/^(break)$/.test(t)) return [E.jump('leave')];
    if (/^next$/.test(t)) return [E.jump('continue')];
    if ((m = t.match(/^return\b\s*(.*)$/))) return [E.jump(('return ' + m[1]).trim())];
    if ((m = t.match(/^raise\b\s*(.*)$/))) return [E.jump(('throw ' + m[1]).trim())];
    if ((m = t.match(/^(exit!?|abort)\b\s*(.*)$/))) return [E.jump(('exit ' + unparen(m[2])).trim())];
    if ((m = t.match(/^(puts|print|p|pp|printf)\b\s*(.*)$/)) && !/^(p|pp)\s*=/.test(t)) return [E.instr(('OUTPUT ' + unparen(m[2])).trim())];
    if ((m = t.match(/^([\w@$.\[\], ]+?)\s*=\s*(?:(?:Integer|Float|String)\s*\(\s*)?(?:\$stdin\.|STDIN\.)?gets\b.*$/))) return [E.instr('INPUT ' + m[1].trim())];
    if (/^(require|require_relative|include|extend|attr_\w+)\b/.test(t)) return [];
    const cm = t.match(/^(?:[\w@.,\s]+=\s*)?(\w+[?!]?)\s*(\(|$|\s)/);
    if (cm && defined.has(cm[1]) && !/^\w+\s*=\s*\w+$/.test(t)) return [E.call(A(t))];
    return [E.instr(A(t))];
  }

  function ifRest(cond, no) {
    const yes = seq(/^(elsif\b|else$|end$)/);
    if (p >= S.length) throw new NsdError('"if" is never closed with "end"', no);
    let m;
    if ((m = S[p].t.match(/^elsif\s+(.+?)(\s+then)?$/))) { const n2 = S[p].no; p++; return E.alt(cond, yes, [ifRest(m[1], n2)]); }
    let nob = [];
    if (/^else$/.test(S[p].t)) { p++; nob = seq(END); }
    expectEnd('if', no);
    return E.alt(cond, yes, nob);
  }

  let prefix = '';
  const main = [];
  while (p < S.length) { const before = p; main.push(...stmt()); if (p === before) p++; }
  if (main.length) roots.unshift(E.root('program', opts.title || '', main));
  if (!roots.length) roots.push(E.root('program', opts.title || '', []));
  return roots;
}

module.exports = { parseRuby };
