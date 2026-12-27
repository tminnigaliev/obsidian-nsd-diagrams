// GNU Octave / MATLAB (subset) -> NSD model.
const { E, NsdError, splitTop, convAssign, forText, offsetExpr, scanTop } = require('./util');

// Replace string contents by placeholders so that brackets/commas inside strings do no harm.
// Returns {masked, restore}.
function maskStrings(line) {
  const strs = [];
  let out = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"' || (c === "'" && isStringQuote(line, i))) {
      let j = i + 1;
      while (j < line.length) {
        if (c === '"' && line[j] === '\\') { j += 2; continue; }
        if (line[j] === c) { if (line[j + 1] === c) { j += 2; continue; } break; }
        j++;
      }
      strs.push(line.slice(i, j + 1));
      out += `\u0001${strs.length - 1}\u0002`;
      i = j; continue;
    }
    out += c;
  }
  const restore = (s) => s.replace(/\u0001(\d+)\u0002/g, (_, k) => strs[+k]);
  return { masked: out, restore };
}
function isStringQuote(line, i) {
  // a ' is a transpose operator right after an identifier, number, closing bracket, ' or .
  let k = i - 1;
  if (k < 0) return true;
  const p = line[k];
  return !/[\w)\]}'.]/.test(p);
}

function stripComment(masked) {
  const m = masked.search(/[%#]/);
  return m >= 0 ? masked.slice(0, m) : masked;
}

function parseOctave(src, opts) {
  // 1. statements
  const raw = src.split(/\r?\n/);
  const S = []; // {t, no}
  let inBlock = false, cont = '', contNo = 0;
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    if (/^\s*[%#]\{\s*$/.test(r)) { inBlock = true; continue; }
    if (inBlock) { if (/^\s*[%#]\}\s*$/.test(r)) inBlock = false; continue; }
    const { masked, restore } = maskStrings(r);
    let code = stripComment(masked);
    if (/\.\.\.\s*$/.test(code)) { if (!cont) contNo = i + 1; cont += restore(code.replace(/\.\.\.\s*$/, ' ')); continue; }
    let full = cont + restore(code); const no = cont ? contNo : i + 1; cont = '';
    const mm = maskStrings(full);
    for (let part of splitTop(mm.masked, ';,', '')) {
      part = mm.restore(part).trim();
      if (part) S.push({ t: part, no });
    }
  }

  // 2. block structure
  let p = 0;
  const defined = new Set(S.map(s => (s.t.match(/^function\b.*?(\w+)\s*(\(|$)/) || [])[1]).filter(Boolean));
  const END = /^(end|endif|endwhile|endfor|endparfor|endswitch|end_try_catch|end_unwind_protect|endfunction|endparallel)$/;

  function seq(stop) {
    const out = [];
    while (p < S.length && !stop.test(S[p].t)) out.push(...stmt());
    return out;
  }
  function expectEnd(what, no) {
    if (p < S.length && END.test(S[p].t)) { p++; return; }
    throw new NsdError(`"${what}" is never closed with "end"`, no);
  }
  const A = (t) => { const ms = maskStrings(t); return ms.restore(convAssign(ms.masked, opts, '')); };

  function stmt() {
    const s = S[p]; let t = s.t; let m;
    const fp = t.match(/^(par)?for\s*\((.*)\)$/); if (fp) t = 'for ' + fp[2];
    if ((m = t.match(/^if\b\s*(.*)$/))) { p++; return [ifRest(m[1], s.no)]; }
    if ((m = t.match(/^while\b\s*(.*)$/))) {
      p++; const b = seq(/^(end|endwhile)$/); expectEnd('while', s.no);
      const c = m[1].trim();
      if (/^(true|1|\(true\))$/.test(c)) return [E.forever(b)];
      return [E.loop('while', 'while ' + c, b)];
    }
    if ((m = t.match(/^(par)?for\b\s*(\w+)\s*=\s*(.*)$/))) {
      p++; const b = seq(/^(end|endfor|endparfor)$/); expectEnd('for', s.no);
      const v = m[2], rng = m[3].trim();
      const { masked, restore } = maskStrings(rng);
      const parts = /^[^\[\]{}]*$/.test(masked) ? splitTop(masked, ':', '').map(x => restore(x).trim()) : [rng];
      if (parts.length === 2) return [E.loop('for', forText(v, parts[0], parts[1], null, opts), b)];
      if (parts.length === 3) return [E.loop('for', forText(v, parts[0], parts[2], parts[1], opts), b)];
      return [E.loop('foreach', `foreach ${v} in ${rng}`, b)];
    }
    if (/^do$/.test(t)) {
      p++; const b = seq(/^until\b/);
      if (p >= S.length) throw new NsdError('"do" needs "until …"', s.no);
      const c = S[p].t.replace(/^until\s*/, ''); p++;
      return [E.repeat('until ' + c, b)];
    }
    if ((m = t.match(/^switch\b\s*(.*)$/))) {
      p++;
      const branches = []; let hasDefault = false;
      while (p < S.length && !END.test(S[p].t)) {
        const c = S[p].t; let cm;
        if ((cm = c.match(/^case\b\s*(.*)$/))) {
          p++;
          let lab = cm[1].trim();
          const cell = lab.match(/^\{(.*)\}$/);
          if (cell) lab = splitTop(cell[1], ',').map(x => x.trim()).join(', ');
          branches.push({ label: lab, body: seq(/^(case\b|otherwise$|end$|endswitch$)/), isDefault: false });
        } else if (/^otherwise$/.test(c)) {
          p++; hasDefault = true;
          branches.push({ label: 'otherwise', body: seq(/^(case\b|otherwise$|end$|endswitch$)/), isDefault: true });
        } else throw new NsdError(`expected "case" or "otherwise", got "${c}"`, S[p].no);
      }
      expectEnd('switch', s.no);
      const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
      return [E.kase(m[1], rest.concat(def), hasDefault)];
    }
    if (/^parallel$/.test(t)) { // pseudocode: parallel / thread ... / thread ... / end
      p++; const threads = [];
      while (p < S.length && !END.test(S[p].t)) {
        if (!/^thread$/.test(S[p].t)) throw new NsdError('expected "thread" inside "parallel", got "' + S[p].t + '"', S[p].no);
        p++; threads.push(seq(/^(thread|end|endparallel)$/));
      }
      expectEnd('parallel', s.no);
      return [E.parallel(threads.length ? threads : [[]])];
    }
    if (/^try$/.test(t)) {
      p++; const b = seq(/^(catch\b|end$|end_try_catch$)/);
      let ct = '', cb = [];
      if (p < S.length && /^catch\b/.test(S[p].t)) { ct = S[p].t.replace(/^catch\s*/, ''); p++; cb = seq(/^(end|end_try_catch)$/); }
      expectEnd('try', s.no);
      return [E.tryc(b, ct, cb, null)];
    }
    if (/^unwind_protect$/.test(t)) {
      p++; const b = seq(/^unwind_protect_cleanup$/); p++;
      const fin = seq(/^(end|end_unwind_protect)$/); expectEnd('unwind_protect', s.no);
      return [E.tryc(b, '', [], fin)];
    }
    if (/^function\b/.test(t)) throw new NsdError('nested "function" is not supported', s.no);
    if (/^break$/.test(t)) { p++; return [E.jump('leave')]; }
    if (/^continue$/.test(t)) { p++; return [E.jump('continue')]; }
    if (/^return$/.test(t)) { p++; return [E.jump('return')]; }
    if ((m = t.match(/^error\s*\((.*)\)$/))) { p++; return [E.jump('throw ' + m[1])]; }
    if ((m = t.match(/^(exit|quit)\b\s*\(?(.*?)\)?$/))) { p++; return [E.jump(('exit ' + m[2]).trim())]; }
    if (/^(else|elseif|case|otherwise|catch|until|unwind_protect_cleanup|thread)\b/.test(t) || END.test(t)) throw new NsdError(`unexpected "${t}"`, s.no);
    p++;
    if ((m = t.match(/^(disp|display|printf|fprintf|puts|fputs|fdisp)\s*\((.*)\)$/))) return [E.instr('OUTPUT ' + m[2])];
    if ((m = t.match(/^(disp|printf|fprintf)\s+(.*)$/))) return [E.instr('OUTPUT ' + m[2])];
    if ((m = t.match(/^([\w.\[\], ]+?)\s*=\s*input\s*\((.*?)(,\s*['"]s['"])?\)$/))) return [E.instr(`INPUT ${m[2]} ${m[1].trim()}`)];
    if ((m = t.match(/^(clc|clear|close|format|pkg|warning)\b/))) return [E.instr(t)];
    const callName = (t.match(/^(?:[\w\[\], .]+=\s*)?(\w+)\s*(\(|$)/) || [])[1];
    if (callName && defined.has(callName)) return [E.call(A(t))];
    return [E.instr(A(t))];
  }

  function ifRest(cond, no) {
    const yes = seq(/^(elseif\b|else$|end$|endif$)/);
    if (p >= S.length) throw new NsdError('"if" is never closed with "end"', no);
    let m;
    if ((m = S[p].t.match(/^elseif\b\s*(.*)$/))) { const n2 = S[p].no; p++; return E.alt(cond, yes, [ifRest(m[1], n2)]); }
    let nob = [];
    if (/^else$/.test(S[p].t)) { p++; nob = seq(/^(end|endif)$/); }
    expectEnd('if', no);
    return E.alt(cond, yes, nob);
  }

  // 3. top level: script code + functions
  const roots = [], main = [];
  while (p < S.length) {
    const s = S[p]; let m;
    if ((m = s.t.match(/^function\b\s*(.*)$/))) {
      p++;
      const head = m[1].replace(/\s+/g, ' ').trim();
      const body = seq(/^(function\b|end$|endfunction$)/);
      if (p < S.length && /^(end|endfunction)$/.test(S[p].t)) p++;
      roots.push(E.root('sub', head, body));
    } else if (/^1$/.test(s.t)) { p++; } // "1;" script-file marker
    else main.push(...stmt());
  }
  if (main.length) roots.unshift(E.root('program', opts.title || '', main));
  if (!roots.length) roots.push(E.root('program', opts.title || '', []));
  return roots;
}

module.exports = { parseOctave };
