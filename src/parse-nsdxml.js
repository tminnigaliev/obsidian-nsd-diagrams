// Structorizer .nsd (XML) -> NSD model. Self-contained tiny XML reader (no DOM needed).
const { E, NsdError, arrowize } = require('./util');

function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e];
  });
}

function parseXml(src) {
  let i = 0;
  const root = { tag: '#doc', attrs: {}, children: [] };
  const stack = [root];
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt < 0) break;
    if (src.startsWith('<!--', lt)) { i = src.indexOf('-->', lt) + 3; if (i < 3) break; continue; }
    if (src.startsWith('<?', lt) || src.startsWith('<!', lt)) { i = src.indexOf('>', lt) + 1; continue; }
    const gt = findTagEnd(src, lt);
    const body = src.slice(lt + 1, gt);
    i = gt + 1;
    if (body[0] === '/') { if (stack.length > 1) stack.pop(); continue; }
    const selfClose = body.endsWith('/');
    const inner = selfClose ? body.slice(0, -1) : body;
    const m = inner.match(/^\s*([\w:.-]+)/);
    if (!m) continue;
    const node = { tag: m[1].replace(/^\w+:/, ''), attrs: {}, children: [] };
    const re = /([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g; let a;
    const rest = inner.slice(m[0].length);
    while ((a = re.exec(rest))) node.attrs[a[1]] = decodeEntities(a[3] != null ? a[3] : a[4]);
    stack[stack.length - 1].children.push(node);
    if (!selfClose) stack.push(node);
  }
  return root;
}
function findTagEnd(s, i) {
  let q = null;
  for (let j = i + 1; j < s.length; j++) {
    const c = s[j];
    if (q) { if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '>') return j;
  }
  return s.length - 1;
}

// Java StringList "comma text":  "a","b ""q"""  -> ['a', 'b "q"']
function commaText(s) {
  if (s == null) return [];
  s = s.trim();
  if (!s.startsWith('"')) return s ? s.split('\n') : [];
  const out = []; let i = 0;
  while (i < s.length) {
    if (s[i] === '"') {
      let j = i + 1, buf = '';
      while (j < s.length) {
        if (s[j] === '"') { if (s[j + 1] === '"') { buf += '"'; j += 2; continue; } break; }
        buf += s[j++];
      }
      out.push(buf); i = j + 1;
    } else if (s[i] === ',') i++;
    else { const k = s.indexOf(',', i); const e = k < 0 ? s.length : k; out.push(s.slice(i, e)); i = e; }
  }
  return out;
}

function parseNsdXml(src, opts) {
  const doc = parseXml(src);
  const rootEl = doc.children.find(c => c.tag === 'root');
  if (!rootEl) throw new NsdError('no <root> element found in .nsd XML');
  const A = (l) => l.map(x => arrowize(x, opts));
  const child = (n, tag) => n.children.find(c => c.tag === tag);

  function deco(el, n) {
    const col = n.attrs.color;
    if (col && /^[0-9a-fA-F]{6}$/.test(col) && col.toLowerCase() !== 'ffffff') el.color = '#' + col;
    const com = commaText(n.attrs.comment).join('\n').trim();
    if (com) el.comment = com;
    if (n.attrs.disabled === '1' || n.attrs.disabled === 'true') el.disabled = true;
    return el;
  }
  function seq(q) { return q ? q.children.map(conv).filter(Boolean) : []; }

  function conv(n) {
    const text = commaText(n.attrs.text);
    switch (n.tag) {
      case 'instruction': return deco(E.instr(A(text)), n);
      case 'call': return deco(E.call(A(text)), n);
      case 'jump': return deco(E.jump(A(text.length ? text : ['leave'])), n);
      case 'alternative': return deco(E.alt(text, seq(child(n, 'qTrue')), seq(child(n, 'qFalse'))), n);
      case 'case': {
        const qs = n.children.filter(c => c.tag === 'qCase');
        const sel = text.slice(1);
        let hasDefault = true;
        if (sel.length && sel[sel.length - 1].trim() === '%') hasDefault = false;
        const branches = qs.map((q, k) => ({ label: sel[k] != null ? sel[k] : '', body: seq(q), isDefault: k === sel.length - 1 }));
        if (!hasDefault) branches.splice(sel.length - 1);
        return deco(E.kase([text[0] || ''], branches, hasDefault), n);
      }
      case 'for': {
        const isIn = (n.attrs.style || '').toUpperCase() === 'TRAVERSAL' || /^\s*(foreach|for\s+each)\b/i.test(text[0] || '');
        return deco(E.loop(isIn ? 'foreach' : 'for', A(text), seq(child(n, 'qFor'))), n);
      }
      case 'while': return deco(E.loop('while', A(text), seq(child(n, 'qWhile'))), n);
      case 'repeat': return deco(E.repeat(A(text), seq(child(n, 'qRepeat'))), n);
      case 'forever': return deco(E.forever(seq(child(n, 'qForever'))), n);
      case 'parallel': return deco(E.parallel(n.children.filter(c => c.tag === 'qPara').map(seq)), n);
      case 'try': {
        const fin = child(n, 'qFinally');
        const finSeq = fin ? seq(fin) : null;
        return deco(E.tryc(seq(child(n, 'qTry')), text.join(' '), seq(child(n, 'qCatch')), finSeq && finSeq.length ? finSeq : null), n);
      }
      default: return null;
    }
  }

  const type = (rootEl.attrs.type || 'program').toLowerCase();
  const kind = type === 'sub' ? 'sub' : (type.startsWith('incl') ? 'includable' : 'program');
  const title = commaText(rootEl.attrs.text);
  const r = E.root(kind, opts.title || title.join(' ') || '', seq(child(rootEl, 'children')));
  const rc = rootEl.attrs.color;
  if (rc && /^[0-9a-fA-F]{6}$/.test(rc) && rc.toLowerCase() !== 'ffffff') r.color = '#' + rc;
  const com = commaText(rootEl.attrs.comment).join('\n').trim(); if (com) r.comment = com;
  return [r];
}

module.exports = { parseNsdXml, parseXml, commaText };
