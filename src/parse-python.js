// Python (subset) -> NSD model.
const { E, NsdError, splitTop, convAssign, forText, offsetExpr, collapseWs, scanTop } = require('./util');

// Split source into logical lines {indent, text, no}, removing comments, joining continuations.
function logicalLines(src) {
  const out = [];
  let i = 0, buf = '', depth = 0, startNo = 1, no = 1, indent = null, atLineStart = true, col = 0;
  const n = src.length;
  const flush = () => {
    const t = buf.trim();
    if (t) out.push({ indent: indent || 0, text: t, no: startNo });
    buf = ''; indent = null; atLineStart = true; col = 0;
  };
  while (i < n) {
    const c = src[i];
    if (atLineStart) {
      if (c === ' ') { col++; i++; continue; }
      if (c === '\t') { col = (Math.floor(col / 8) + 1) * 8; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { i++; no++; col = 0; continue; }
      if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
      atLineStart = false; indent = col; startNo = no;
    }
    // strings (with prefixes handled implicitly: the prefix letters are just copied)
    if (c === '"' || c === "'") {
      const triple = src.substr(i, 3) === c.repeat(3);
      const q = triple ? c.repeat(3) : c;
      let j = i + q.length;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src.substr(j, q.length) === q) { j += q.length; break; }
        if (src[j] === '\n') { if (!triple) break; no++; }
        j++;
      }
      buf += src.slice(i, j).replace(/\n/g, ' ');
      i = j; continue;
    }
    if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
    if ('([{'.includes(c)) depth++;
    if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    if (c === '\\' && src[i + 1] === '\n') { buf += ' '; i += 2; no++; continue; }
    if (c === '\r') { i++; continue; }
    if (c === '\n') {
      no++; i++;
      if (depth > 0) { buf += ' '; continue; }
      flush(); continue;
    }
    buf += c; i++;
  }
  flush();
  return out;
}

const COMPOUND = /^(if|elif|else|while|for|def|class|try|except|finally|with|match|case|parallel|thread|async\s+def|async\s+for|async\s+with)\b/;

// Turn logical lines into a tree of {text, no, children}; inline suites "if x: y" are expanded.
function buildTree(ll) {
  const root = { children: [], indent: -1 };
  const stack = [root];
  const push = (node, indent) => {
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    stack[stack.length - 1].children.push(node);
  };
  for (const l of ll) {
    let text = l.text;
    if (COMPOUND.test(text)) {
      // find header colon
      let ci = -1;
      scanTop(text, (i, c) => { if (c === ':' && text[i + 1] !== '=') { ci = i; return true; } return false; });
      if (ci < 0) throw new NsdError(`missing ":" in "${text}"`, l.no);
      const head = text.slice(0, ci).trim(), rest = text.slice(ci + 1).trim();
      const node = { text: head, no: l.no, children: [], indent: l.indent };
      push(node, l.indent);
      if (rest) {
        for (const s of splitTop(rest, ';')) if (s.trim()) node.children.push({ text: s.trim(), no: l.no, children: [] });
      } else stack.push(node);
    } else {
      for (const s of splitTop(text, ';')) if (s.trim()) push({ text: s.trim(), no: l.no, children: [], indent: l.indent }, l.indent);
    }
  }
  return root.children;
}

function parsePython(src, opts) {
  const tree = buildTree(logicalLines(src));
  const defined = new Set();
  const collectDefs = (nodes) => nodes.forEach(n => {
    const m = n.text.match(/^(async\s+)?def\s+(\w+)/); if (m) defined.add(m[2]);
    if (/^class\b/.test(n.text)) collectDefs(n.children);
  });
  collectDefs(tree);

  const roots = [], main = [];

  function simple(t, no) {
    let m;
    if (/^pass$/.test(t) || /^(import|from)\s/.test(t) || /^(global|nonlocal)\s/.test(t)) return [];
    if (/^(['"]|[rbuf]+['"])/i.test(t) && /['"]$/.test(t)) return []; // docstring
    if (t === 'break') return [E.jump('leave')];
    if (t === 'continue') return [E.jump('continue')];
    if ((m = t.match(/^return\b\s*(.*)$/))) return [E.jump(('return ' + m[1]).trim())];
    if ((m = t.match(/^raise\b\s*(.*)$/))) return [E.jump(('throw ' + m[1]).trim())];
    if ((m = t.match(/^(sys\.)?exit\s*\((.*)\)$/))) return [E.jump(('exit ' + m[2]).trim())];
    if ((m = t.match(/^print\s*\((.*)\)$/))) {
      const args = splitTop(m[1], ',').map(s => s.trim()).filter(s => s && !/^(end|sep|file|flush)\s*=/.test(s));
      return [E.instr(('OUTPUT ' + args.join(', ')).trim())];
    }
    if ((m = t.match(/^([\w.\[\]]+(?:\s*,\s*[\w.\[\]]+)*)\s*=\s*(?:\w+\s*\(\s*)?input\s*\((.*?)\)\s*\)?(\.\w+\(.*\))?$/))) {
      const prompt = m[2].trim();
      return [E.instr(`INPUT ${prompt ? prompt + ' ' : ''}${m[1]}`.replace(/\s+/g, ' '))];
    }
    const callM = t.match(/^(?:([\w.,\s\[\]]+?)\s*=\s*)?(\w+)\s*\((.*)\)$/);
    if (callM && defined.has(callM[2])) return [E.call(convAssign(t, opts))];
    return [E.instr(convAssign(t, opts))];
  }

  function seq(nodes) {
    const out = [];
    for (let k = 0; k < nodes.length; k++) {
      const n = nodes[k], t = n.text;
      let m;
      if ((m = t.match(/^if\b\s*(.*)$/))) {
        // gather elif / else chain
        const chain = [{ cond: m[1], body: n.children }];
        let elseBody = null;
        while (k + 1 < nodes.length) {
          const nx = nodes[k + 1]; let mm;
          if ((mm = nx.text.match(/^elif\b\s*(.*)$/))) { chain.push({ cond: mm[1], body: nx.children }); k++; }
          else if (/^else$/.test(nx.text)) { elseBody = nx.children; k++; break; }
          else break;
        }
        let no = elseBody ? seq(elseBody) : [];
        for (let j = chain.length - 1; j >= 0; j--) {
          const el = E.alt(chain[j].cond, seq(chain[j].body), no);
          no = [el];
        }
        out.push(no[0]);
        continue;
      }
      if ((m = t.match(/^while\b\s*(.*)$/))) {
        const cond = m[1].trim();
        if (/^(True|1|\(True\))$/.test(cond)) out.push(E.forever(seq(n.children)));
        else out.push(E.loop('while', 'while ' + cond, seq(n.children)));
        if (k + 1 < nodes.length && /^else$/.test(nodes[k + 1].text)) { out.push(...seq(nodes[k + 1].children)); k++; }
        continue;
      }
      if ((m = t.match(/^(?:async\s+)?for\b\s*(.+?)\s+in\s+(.*)$/))) {
        const v = m[1].trim(), it = m[2].trim();
        const r = it.match(/^range\s*\((.*)\)$/);
        let el = null;
        if (r) {
          const a = splitTop(r[1], ',').map(s => s.trim());
          if (a.length === 1) el = E.loop('for', forText(v, '0', offsetExpr(a[0], -1), null, opts), seq(n.children));
          else if (a.length === 2) el = E.loop('for', forText(v, a[0], offsetExpr(a[1], -1), null, opts), seq(n.children));
          else if (a.length === 3 && /^[+-]?\d+$/.test(a[2])) {
            const st = parseInt(a[2], 10);
            el = E.loop('for', forText(v, a[0], offsetExpr(a[1], st > 0 ? -1 : 1), a[2], opts), seq(n.children));
          }
        }
        if (!el) el = E.loop('foreach', `foreach ${v} in ${it}`, seq(n.children));
        out.push(el);
        if (k + 1 < nodes.length && /^else$/.test(nodes[k + 1].text)) { out.push(...seq(nodes[k + 1].children)); k++; }
        continue;
      }
      if (/^try$/.test(t)) {
        const body = seq(n.children);
        const handlers = []; let fin = null, elseB = null;
        while (k + 1 < nodes.length) {
          const nx = nodes[k + 1]; let mm;
          if ((mm = nx.text.match(/^except\b\s*(.*)$/))) { handlers.push({ what: mm[1].trim(), body: seq(nx.children) }); k++; }
          else if (/^else$/.test(nx.text)) { elseB = seq(nx.children); k++; }
          else if (/^finally$/.test(nx.text)) { fin = seq(nx.children); k++; break; }
          else break;
        }
        if (elseB) body.push(...elseB);
        let catchText = '', catchBody = [];
        if (handlers.length === 1) { catchText = handlers[0].what; catchBody = handlers[0].body; }
        else if (handlers.length > 1) {
          // several except clauses -> CASE on the exception type
          const branches = handlers.map(h => ({ label: h.what || 'default', body: h.body, isDefault: !h.what }));
          const hasDef = branches.some(b => b.isDefault);
          catchText = 'e';
          catchBody = [E.kase('type(e)', branches.filter(b => !b.isDefault).concat(branches.filter(b => b.isDefault)), hasDef)];
        }
        out.push(E.tryc(body, catchText, catchBody, fin));
        continue;
      }
      if ((m = t.match(/^match\b\s*(.*)$/))) {
        const branches = []; let hasDefault = false;
        for (const c of n.children) {
          const cm = c.text.match(/^case\b\s*(.*)$/);
          if (!cm) continue;
          let lab = cm[1].trim();
          const isDef = lab === '_';
          if (isDef) { hasDefault = true; lab = 'default'; }
          else lab = splitTop(lab, '|').map(s => s.trim()).join(', ');
          branches.push({ label: lab, body: seq(c.children), isDefault: isDef });
        }
        const def = branches.filter(b => b.isDefault), rest = branches.filter(b => !b.isDefault);
        out.push(E.kase(m[1], rest.concat(def), hasDefault));
        continue;
      }
      if (/^parallel$/.test(t)) { // pseudocode: parallel: / thread: blocks
        const threads = n.children.map(c => {
          if (!/^thread$/.test(c.text)) throw new NsdError('only "thread:" blocks may stand directly inside "parallel:"', c.no);
          return seq(c.children);
        });
        out.push(E.parallel(threads.length ? threads : [[]]));
        continue;
      }
      if (/^thread$/.test(t)) throw new NsdError('"thread:" outside of "parallel:"', n.no);
      if (/^(async\s+)?with\b/.test(t)) { out.push(E.instr(t)); out.push(...seq(n.children)); continue; }
      if (/^(async\s+)?def\b/.test(t) || /^class\b/.test(t)) continue; // handled at top level
      if (/^(elif|else|except|finally|case)\b/.test(t)) throw new NsdError(`unexpected "${t}"`, n.no);
      out.push(...simple(t, n.no));
    }
    return out;
  }

  function addDef(n, prefix) {
    const m = n.text.match(/^(?:async\s+)?def\s+(\w+)\s*\((.*)\)\s*(->.*)?$/);
    if (!m) throw new NsdError(`cannot read "${n.text}"`, n.no);
    const params = splitTop(m[2], ',').map(s => s.trim()).filter(s => s && s !== 'self');
    roots.push(E.root(m[1] === 'main' && !prefix ? 'program' : 'sub', `${prefix}${m[1]}(${params.join(', ')})`, seq(n.children)));
  }

  const subs = [];
  for (const n of tree) {
    if (/^(async\s+)?def\b/.test(n.text)) subs.push(() => addDef(n, ''));
    else if (/^class\b/.test(n.text)) {
      const cname = n.text.replace(/^class\s+/, '').replace(/\(.*$/, '').trim();
      subs.push(() => n.children.filter(c => /^(async\s+)?def\b/.test(c.text)).forEach(c => addDef(c, cname + '.')));
    } else main.push(n);
  }
  let mainBody = seq(main);
  // drop the idiomatic  if __name__ == "__main__": main()  wrapper
  if (mainBody.length === 1 && mainBody[0].type === 'if' && /__name__/.test(mainBody[0].text[0]) && !mainBody[0].no.length) {
    mainBody = mainBody[0].yes;
  }
  if (mainBody.length) roots.push(E.root('program', opts.title || 'main', mainBody));
  subs.forEach(f => f());
  // put a def main() first
  roots.sort((a, b) => (b.kind === 'program') - (a.kind === 'program'));
  return roots;
}

module.exports = { parsePython, logicalLines };
