// NSD model -> SVG string.  measure(text) must return the text width in px for the given font.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Colours go into attributes unquoted by esc(): accept only #rgb / #rrggbb, anything else means "no colour".
const safeColor = (c) => (typeof c === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c) ? c : null);

function renderSvg(root, cfg) {
  const fs = cfg.fontSize || 14;
  const measure = cfg.measure;
  const lh = Math.round(fs * 1.35);
  const pad = Math.max(3, Math.round(fs * 0.4));
  const bar = Math.round(fs * 1.3);   // loop side bar
  const ci = Math.round(fs * 0.55);   // call inner line inset
  const ji = Math.round(fs * 0.9);    // jump chevron depth
  const rp = Math.round(fs * 0.5);    // root inner margin
  const LB = Object.assign({ T: 'T', F: 'F', try: 'try', catch: 'catch', finally: 'finally' }, root.labels || {});
  const labT = LB.T, labF = LB.F;

  const tw = (lines) => lines.reduce((m, l) => Math.max(m, measure(l)), 0);
  const th = (lines) => (lines.length ? lines.length * lh + 2 * pad : rp);
  const emptyH = lh + 2 * pad;

  // ---------- minimal widths ----------
  const minCache = new Map();
  function minW(el) {
    if (minCache.has(el)) return minCache.get(el);
    let w;
    switch (el.type) {
      case 'instr': w = tw(el.text) + 2 * pad; break;
      case 'call': w = tw(el.text) + 2 * pad + 2 * ci; break;
      case 'jump': w = tw(el.text) + 2 * pad + ji; break;
      case 'if': w = Math.max(seqMin(el.yes) + seqMin(el.no), tw(el.text) * 1.3 + 2 * pad + measure(labT) + measure(labF) + 2 * pad); break;
      case 'case': {
        const cols = el.branches.reduce((s, b) => s + colMin(b), 0);
        w = Math.max(cols, tw(el.text) * 1.3 + 2 * pad);
        break;
      }
      case 'for': case 'foreach': case 'while': case 'repeat':
        w = Math.max(tw(el.text) + 2 * pad, bar + seqMin(el.body)); break;
      case 'forever': w = bar + seqMin(el.body); break;
      case 'parallel': w = Math.max(el.threads.reduce((s, t) => s + seqMin(t), 0), 4 * lh); break;
      case 'try': w = Math.max(tw([LB.catch + ' ' + el.catchText, LB.finally, LB.try]) + 2 * pad,
        bar + Math.max(seqMin(el.body), seqMin(el.catchBody), el.fin ? seqMin(el.fin) : 0)); break;
      case 'root': w = Math.max(tw(el.titleLines) * 1.12 + 2 * pad + (el.kind === 'program' ? 0 : fs), seqMin(el.body) + 2 * rp); break;
      default: w = 40;
    }
    w = Math.ceil(w);
    minCache.set(el, w);
    return w;
  }
  const colMin = (b) => Math.max(seqMin(b.body), measure(b.label) + 2 * pad);
  function seqMin(list) { return list.reduce((m, e) => Math.max(m, minW(e)), measure('∅') + 2 * pad + 4); }

  // ---------- splitting a width over columns ----------
  function split(W, mins) {
    const total = mins.reduce((a, b) => a + b, 0);
    const extra = Math.max(0, W - total);
    const out = []; let acc = 0;
    mins.forEach((m, k) => {
      if (k === mins.length - 1) { out.push(W - acc); return; }
      const w = Math.round(m + extra * (m / total)); out.push(w); acc += w;
    });
    return out;
  }

  // header with a triangle: text block height t must fit at depth t inside width W
  function triH(textW, nLines, W) {
    const t = pad + nLines * lh;
    const need = W - textW - 2 * pad > 4 ? t * W / (W - textW - 2 * pad) : t * 4;
    return Math.ceil(Math.max(t + lh + pad, need, t * 1.6));
  }

  // ---------- heights ----------
  function seqH(list, W) { return list.length ? list.reduce((s, e) => s + height(e, W), 0) : emptyH; }
  function height(el, W) {
    switch (el.type) {
      case 'instr': case 'call': case 'jump': return th(el.text);
      case 'if': {
        const [wy, wn] = split(W, [seqMin(el.yes), seqMin(el.no)]);
        return triH(tw(el.text), el.text.length, W) + Math.max(seqH(el.yes, wy), seqH(el.no, wn));
      }
      case 'case': {
        const ws = split(W, el.branches.map(colMin));
        const hh = caseHeadH(el, W, ws);
        return hh + Math.max(emptyH, ...el.branches.map((b, k) => seqH(b.body, ws[k])));
      }
      case 'for': case 'foreach': case 'while': return th(el.text) + seqH(el.body, W - bar);
      case 'repeat': return th(el.text) + seqH(el.body, W - bar);
      case 'forever': return 2 * pad + seqH(el.body, W - bar) + 2 * pad;
      case 'parallel': {
        const ws = split(W, el.threads.map(seqMin));
        return 2 * lh + Math.max(...el.threads.map((t, k) => seqH(t, ws[k])));
      }
      case 'try': {
        let h = th(['try']) + seqH(el.body, W - bar) + th(['catch']) + seqH(el.catchBody, W - bar);
        if (el.fin) h += th(['finally']) + seqH(el.fin, W - bar);
        return h + pad;
      }
      case 'root': return th(el.titleLines) + seqH(el.body, W - 2 * rp) + rp;
    }
    return lh;
  }
  function caseHeadH(el, W, ws) {
    const n = el.branches.length;
    const xd = el.hasDefault && n > 1 ? W - ws[n - 1] : W;
    // triangle part: discriminator must fit; it is narrowest near the bottom, use the width over the full W
    const tri = triH(tw(el.text), el.text.length, Math.max(xd, W * 0.6));
    return tri + lh + pad;
  }

  // ---------- drawing ----------
  const out = [];
  const S = 'stroke="currentColor" stroke-width="1"';
  const rect = (x, y, w, h, fill) => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill || 'none'}" ${S}/>`);
  const line = (x1, y1, x2, y2) => out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S}/>`);
  const poly = (pts, fill) => out.push(`<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${fill || 'none'}" ${S}/>`);
  const txtColor = (fill) => fill ? ' fill="#000"' : ' fill="currentColor"';
  function text(lines, x, y, anchor, fill, cls) {
    lines.forEach((l, k) => {
      const yy = y + pad + k * lh + Math.round(lh * 0.74);
      out.push(`<text x="${x}" y="${yy}"${anchor ? ` text-anchor="${anchor}"` : ''}${txtColor(fill)}${cls ? ` class="${cls}"` : ''} xml:space="preserve">${esc(l)}</text>`);
    });
  }
  function open(el) {
    const attrs = [];
    if (el.disabled) attrs.push('opacity="0.45"');
    out.push(`<g${attrs.length ? ' ' + attrs.join(' ') : ''}>`);
    if (el.comment) out.push(`<title>${esc(el.comment)}</title>`);
  }

  function drawSeq(list, x, y, W, H) {
    if (!list.length) {
      rect(x, y, W, H);
      out.push(`<text x="${x + W / 2}" y="${y + Math.min(H, emptyH) / 2 + fs * 0.35}" text-anchor="middle" fill="currentColor" opacity="0.4">∅</text>`);
      return;
    }
    let yy = y;
    list.forEach((e, k) => {
      const h = height(e, W);
      draw(e, x, yy, W, k === list.length - 1 ? H - (yy - y) : h);
      yy += h;
    });
  }

  function draw(el, x, y, W, H) {
    open(el);
    const fill = safeColor(el.color);
    switch (el.type) {
      case 'instr': rect(x, y, W, H, fill); text(el.text, x + pad, y, null, fill); break;
      case 'call': {
        const h = th(el.text);
        rect(x, y, W, H, fill);
        line(x + ci, y, x + ci, y + h); line(x + W - ci, y, x + W - ci, y + h);
        text(el.text, x + ci + pad, y, null, fill);
        if (H > h) line(x, y + h, x + W, y + h);
        break;
      }
      case 'jump': {
        const h = th(el.text);
        rect(x, y, W, H, fill);
        out.push(`<polyline points="${x + ji},${y} ${x},${y + h / 2} ${x + ji},${y + h}" fill="none" ${S}/>`);
        text(el.text, x + ji + pad, y, null, fill);
        if (H > h) line(x, y + h, x + W, y + h);
        break;
      }
      case 'if': {
        const [wy, wn] = split(W, [seqMin(el.yes), seqMin(el.no)]);
        const hh = triH(tw(el.text), el.text.length, W);
        const xs = x + wy;
        rect(x, y, W, hh, fill);
        line(x, y, xs, y + hh); line(x + W, y, xs, y + hh);
        // condition text centred in the free band at its lowest line
        const t = pad + el.text.length * lh;
        const left = x + (xs - x) * t / hh, right = x + W - (x + W - xs) * t / hh;
        let cx = (left + right) / 2;
        const half = tw(el.text) / 2;
        cx = Math.min(Math.max(cx, x + pad + half), x + W - pad - half);
        text(el.text, cx, y, 'middle', fill);
        out.push(`<text x="${x + pad}" y="${y + hh - pad}"${txtColor(fill)} class="nsd-label">${esc(labT)}</text>`);
        out.push(`<text x="${x + W - pad}" y="${y + hh - pad}" text-anchor="end"${txtColor(fill)} class="nsd-label">${esc(labF)}</text>`);
        drawSeq(el.yes, x, y + hh, wy, H - hh);
        drawSeq(el.no, xs, y + hh, wn, H - hh);
        break;
      }
      case 'case': {
        const n = el.branches.length;
        const ws = split(W, el.branches.map(colMin));
        const hh = caseHeadH(el, W, ws);
        const tri = hh - lh - pad;
        const xd = el.hasDefault && n > 1 ? x + W - ws[n - 1] : x + W;
        rect(x, y, W, hh, fill);
        line(x, y, xd, y + tri);
        if (xd < x + W) line(x + W, y, xd, y + tri);
        line(x, y + tri, x + W, y + tri);
        // column separators: from the label row up to the diagonal
        let cx = x;
        ws.forEach((w, k) => {
          const b = el.branches[k];
          out.push(`<text x="${cx + w / 2}" y="${y + tri + Math.round(lh * 0.8)}" text-anchor="middle"${txtColor(fill)}>${esc(b.label)}</text>`);
          cx += w;
          if (k < n - 1) {
            const yd = cx <= xd ? y + tri * (cx - x) / (xd - x) : y + tri * (x + W - cx) / (x + W - xd);
            line(cx, yd, cx, y + hh);
          }
        });
        const t = pad + el.text.length * lh;
        const left = x + (xd - x) * t / tri, right = x + W - (x + W - xd) * t / tri;
        let tx = (left + right) / 2; const half = tw(el.text) / 2;
        tx = Math.min(Math.max(tx, x + pad + half), x + W - pad - half);
        text(el.text, tx, y, 'middle', fill);
        cx = x;
        ws.forEach((w, k) => { drawSeq(el.branches[k].body, cx, y + hh, w, H - hh); cx += w; });
        break;
      }
      case 'for': case 'foreach': case 'while': {
        const hh = th(el.text);
        poly([[x, y], [x + W, y], [x + W, y + hh], [x + bar, y + hh], [x + bar, y + H], [x, y + H]], fill);
        text(el.text, x + pad, y, null, fill);
        drawSeq(el.body, x + bar, y + hh, W - bar, H - hh);
        break;
      }
      case 'repeat': {
        const fh = th(el.text);
        const bh = H - fh;
        poly([[x, y], [x + bar, y], [x + bar, y + bh], [x + W, y + bh], [x + W, y + H], [x, y + H]], fill);
        text(el.text, x + pad, y + bh, null, fill);
        drawSeq(el.body, x + bar, y, W - bar, bh);
        break;
      }
      case 'forever': {
        const b = 2 * pad;
        rect(x, y, W, H, fill);
        drawSeq(el.body, x + bar, y + b, W - bar, H - 2 * b);
        break;
      }
      case 'parallel': {
        const ws = split(W, el.threads.map(seqMin));
        const d = lh;
        rect(x, y, W, H, fill);
        line(x, y, x + d, y + lh); line(x + W, y, x + W - d, y + lh);
        line(x, y + H, x + d, y + H - lh); line(x + W, y + H, x + W - d, y + H - lh);
        let cx = x;
        ws.forEach((w, k) => { drawSeq(el.threads[k], cx, y + lh, w, H - 2 * lh); cx += w; });
        break;
      }
      case 'try': {
        const hT = th(['try']);
        rect(x, y, W, H, fill);
        let yy = y;
        text([LB.try], x + pad, yy, null, fill, 'nsd-kw'); yy += hT;
        const hb = seqH(el.body, W - bar); drawSeq(el.body, x + bar, yy, W - bar, hb); yy += hb;
        line(x + bar, yy, x + W, yy);
        text([(LB.catch + ' ' + el.catchText).trim()], x + pad, yy, null, fill, 'nsd-kw'); yy += hT;
        const hc = el.fin ? seqH(el.catchBody, W - bar) : H - (yy - y) - pad;
        drawSeq(el.catchBody, x + bar, yy, W - bar, hc); yy += hc;
        if (el.fin) {
          line(x + bar, yy, x + W, yy);
          text([LB.finally], x + pad, yy, null, fill, 'nsd-kw'); yy += hT;
          drawSeq(el.fin, x + bar, yy, W - bar, H - (yy - y) - pad);
        }
        break;
      }
      case 'root': {
        const hh = th(el.titleLines);
        const r = fs * 0.9;
        if (el.kind === 'sub') out.push(`<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${r}" ry="${r}" fill="${fill || 'none'}" ${S}/>`);
        else if (el.kind === 'includable') poly([[x + r, y], [x + W - r, y], [x + W, y + r], [x + W, y + H], [x, y + H], [x, y + r]], fill);
        else rect(x, y, W, H, fill);
        text(el.titleLines, x + (el.kind === 'program' ? pad : r), y, null, fill, 'nsd-title');
        drawSeq(el.body, x + rp, y + hh, W - 2 * rp, H - hh - rp);
        break;
      }
    }
    out.push('</g>');
  }

  root.titleLines = root.title ? [root.title] : [];
  const W = Math.max(minW(root), cfg.width || 0);
  const H = height(root, W);
  draw(root, 0.5, 0.5, W, H);
  const sw = Math.ceil(W + 1), sh = Math.ceil(H + 1);
  return {
    width: sw, height: sh,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" class="nsd-svg" width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}" font-family="${esc(cfg.fontFamily || 'sans-serif')}" font-size="${fs}"${safeColor(cfg.background) ? ` style="color:${safeColor(cfg.color) || '#222'}"` : ''}>${safeColor(cfg.background) ? `<rect width="100%" height="100%" fill="${safeColor(cfg.background)}"/>` : ''}${out.join('')}</svg>`,
  };
}

module.exports = { renderSvg };
