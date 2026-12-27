// BASIC (QBasic / FreeBASIC / Visual Basic, subset) -> NSD model.
const { E, NsdError, splitTop, convAssign, forText } = require('./util');

function statements(src) {
  const out = [];
  const raw = src.split(/\r?\n/);
  let cont = '', contNo = 0;
  raw.forEach((r, i) => {
    let line = r.replace(/^\s*\d+\s+/, ''); // line numbers
    line = stripComment(line).trim();
    if (/\s_$/.test(line)) { if (!cont) contNo = i + 1; cont += line.slice(0, -1) + ' '; return; }
    const full = cont + line; const no = cont ? contNo : i + 1; cont = '';
    if (!full) return;
    // single-line IF stays whole; others split on ':'
    if (/^if\b.*\bthen\s+\S/i.test(full)) { out.push({ t: full, no }); return; }
    for (const s of splitColon(full)) if (s.trim()) out.push({ t: s.trim(), no });
  });
  return out;
}
function stripComment(line) {
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') q = !q;
    if (q) continue;
    if (c === "'") return line.slice(0, i);
    if (/^rem\b/i.test(line.slice(i)) && (i === 0 || /[\s:]/.test(line[i - 1]))) return line.slice(0, i);
  }
  return line;
}
function splitColon(s) { return splitTop(s, ':', '"'); }

function parseBasic(src, opts) {
  const S = statements(src);
  let p = 0;
  const A = (t) => convAssign(t.replace(/^let\s+/i, ''), opts, '"');
  const defined = new Set(S.map(s => (s.t.match(/^(?:(?:public|private|static|shared|friend)\s+)*(?:sub|function)\s+(\w+)/i) || [])[1]).filter(Boolean).map(x => x.toLowerCase()));
  const roots = [];
  const at = (re) => p < S.length && re.test(S[p].t);

  function seq(stop) {
    const out = [];
    while (p < S.length && !stop.test(S[p].t)) out.push(...stmt());
    return out;
  }
  function need(re, what, no) {
    if (at(re)) { p++; return; }
    throw new NsdError(`"${what}" is never closed`, no);
  }

  function stmt() {
    const s = S[p]; const t = s.t; let m;
    // single-line IF
    if ((m = t.match(/^if\s+(.+?)\s+then\s+(.+?)(?:\s+else\s+(.+))?$/i))) {
      p++;
      const part = (x) => x == null ? [] : (/^\d+$/.test(x.trim()) ? [E.jump('goto ' + x.trim())] : splitColon(x).flatMap(y => y.trim() ? one(y.trim(), s.no) : []));
      return [E.alt(m[1], part(m[2]), part(m[3]))];
    }
    if ((m = t.match(/^if\s+(.+?)\s+then$/i))) { p++; return [ifRest(m[1], s.no)]; }
    if ((m = t.match(/^for\s+each\s+(\w+)(?:\s+as\s+\w+)?\s+in\s+(.+)$/i))) {
      p++; const b = seq(/^next\b/i); need(/^next\b/i, 'for each', s.no);
      return [E.loop('foreach', `foreach ${m[1]} in ${m[2]}`, b)];
    }
    if ((m = t.match(/^for\s+(\w+)(?:\s+as\s+\w+)?\s*=\s*(.+?)\s+to\s+(.+?)(?:\s+step\s+(.+))?$/i))) {
      p++; const b = seq(/^next\b/i); need(/^next\b/i, 'for', s.no);
      return [E.loop('for', forText(m[1], m[2], m[3], m[4] || null, opts), b)];
    }
    if ((m = t.match(/^while\s+(.+)$/i))) {
      p++; const b = seq(/^(wend|end\s+while)$/i); need(/^(wend|end\s+while)$/i, 'while', s.no);
      return [/^(true|-1|1)$/i.test(m[1]) ? E.forever(b) : E.loop('while', 'while ' + m[1], b)];
    }
    if ((m = t.match(/^do(?:\s+(while|until)\s+(.+))?$/i))) {
      p++; const b = seq(/^loop\b/i);
      if (p >= S.length) throw new NsdError('"DO" is never closed with "LOOP"', s.no);
      const lm = S[p].t.match(/^loop(?:\s+(while|until)\s+(.+))?$/i); p++;
      if (m[1]) return [E.loop('while', m[1].toLowerCase() === 'while' ? 'while ' + m[2] : `while not (${m[2]})`, b)];
      if (lm && lm[1]) return [E.repeat(lm[1].toLowerCase() === 'until' ? 'until ' + lm[2] : 'while ' + lm[2], b)];
      return [E.forever(b)];
    }
    if ((m = t.match(/^select\s+case\s+(.+)$/i))) {
      p++;
      const branches = []; let hasDefault = false;
      while (p < S.length && !/^end\s+select$/i.test(S[p].t)) {
        const c = S[p].t; let cm;
        if (/^case\s+else$/i.test(c)) { p++; hasDefault = true; branches.push({ label: 'else', body: seq(/^(case\b|end\s+select$)/i), isDefault: true }); }
        else if ((cm = c.match(/^case\s+(.+)$/i))) { p++; branches.push({ label: cm[1], body: seq(/^(case\b|end\s+select$)/i), isDefault: false }); }
        else throw new NsdError(`expected "CASE", got "${c}"`, S[p].no);
      }
      need(/^end\s+select$/i, 'select case', s.no);
      return [E.kase(m[1], branches, hasDefault)];
    }
    if (/^try$/i.test(t)) {
      p++; const b = seq(/^(catch\b|finally$|end\s+try$)/i);
      let ct = '', cb = [], fin = null;
      while (at(/^catch\b/i)) { const c = S[p].t.replace(/^catch\s*/i, ''); p++; const x = seq(/^(catch\b|finally$|end\s+try$)/i); if (!ct) { ct = c; cb = x; } else cb.push(...x); }
      if (at(/^finally$/i)) { p++; fin = seq(/^end\s+try$/i); }
      need(/^end\s+try$/i, 'try', s.no);
      return [E.tryc(b, ct, cb, fin)];
    }
    if ((m = t.match(/^(?:(?:public|private|static|shared|friend|overrides|overridable)\s+)*(sub|function)\s+(.+)$/i))) {
      p++; const kind = m[1].toLowerCase();
      const endRe = new RegExp(`^end\\s+${kind}$`, 'i');
      const b = seq(endRe); need(endRe, kind, s.no);
      const isMain = /^main\b/i.test(m[2]);
      roots.push(E.root(isMain ? 'program' : 'sub', m[2].replace(/\s+as\s+\w+\s*$/i, (x) => x), b));
      return [];
    }
    if (/^(module|class|namespace|structure)\b/i.test(t)) { p++; return []; }
    if (/^end\s+(module|class|namespace|structure)$/i.test(t)) { p++; return []; }
    if (/^(else|elseif|end\s+if|endif|next|wend|loop|case|end\s+select|catch|finally|end\s+try|end\s+sub|end\s+function)\b/i.test(t)) throw new NsdError(`unexpected "${t}"`, s.no);
    p++;
    return one(t, s.no);
  }

  function one(t, no) {
    let m;
    if (/^exit\s+(for|do|while)$/i.test(t)) return [E.jump('leave')];
    if (/^exit\s+(sub|function)$/i.test(t)) return [E.jump('return')];
    if (/^(end|stop)$/i.test(t)) return [E.jump('exit')];
    if (/^continue\s+(for|do|while)$/i.test(t)) return [E.jump('continue')];
    if ((m = t.match(/^return\b\s*(.*)$/i))) return [E.jump(('return ' + m[1]).trim())];
    if ((m = t.match(/^(goto)\s+(.+)$/i))) return [E.jump('goto ' + m[2])];
    if ((m = t.match(/^gosub\s+(.+)$/i))) return [E.call('gosub ' + m[1])];
    if ((m = t.match(/^throw\s+(.+)$/i))) return [E.jump('throw ' + m[1])];
    if ((m = t.match(/^(print|\?)\s*(.*)$/i))) return [E.instr(('OUTPUT ' + m[2].replace(/\s*;\s*$/, '').replace(/\s*;\s*/g, ', ')).trim())];
    if ((m = t.match(/^(?:line\s+)?input\s+(?:("[^"]*")\s*[;,]\s*)?(.+)$/i))) return [E.instr(`INPUT ${m[1] ? m[1] + ' ' : ''}${m[2]}`)];
    if ((m = t.match(/^console\.(writeline|write)\s*\((.*)\)$/i))) return [E.instr(('OUTPUT ' + m[2]).trim())];
    if ((m = t.match(/^(\w+)\s*=\s*console\.readline\s*\(\s*\)$/i))) return [E.instr('INPUT ' + m[1])];
    if ((m = t.match(/^call\s+(.+)$/i))) return [E.call(m[1])];
    const nm = (t.match(/^(\w+)/) || [])[1];
    if (nm && defined.has(nm.toLowerCase()) && !/^\w+\s*=/.test(t)) return [E.call(t)];
    const rhs = t.match(/^\w+\s*=\s*(\w+)\s*\(/);
    if (rhs && defined.has(rhs[1].toLowerCase())) return [E.call(A(t))];
    void no;
    return [E.instr(A(t))];
  }

  function ifRest(cond, no) {
    const stop = /^(elseif\b|else$|end\s*if$)/i;
    const yes = seq(stop);
    if (p >= S.length) throw new NsdError('"IF" is never closed with "END IF"', no);
    let m;
    if ((m = S[p].t.match(/^elseif\s+(.+?)\s+then$/i))) { const n2 = S[p].no; p++; return E.alt(cond, yes, [ifRest(m[1], n2)]); }
    let nob = [];
    if (/^else$/i.test(S[p].t)) { p++; nob = seq(/^end\s*if$/i); }
    need(/^end\s*if$/i, 'IF', no);
    return E.alt(cond, yes, nob);
  }

  const main = [];
  while (p < S.length) { const before = p; main.push(...stmt()); if (p === before) p++; }
  if (main.length) roots.unshift(E.root('program', opts.title || '', main));
  if (!roots.length) roots.push(E.root('program', opts.title || '', []));
  roots.sort((x, y) => (y.kind === 'program') - (x.kind === 'program'));
  return roots;
}

module.exports = { parseBasic };
