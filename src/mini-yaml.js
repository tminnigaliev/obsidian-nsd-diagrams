// A tiny YAML reader for tests: "key: value" lines, flow lists, quoted or plain scalars,
// and block lists ("key:" followed by "  - item"). Enough for the profile notes; Obsidian uses its own parseYaml.
function scalar(v) {
  v = v.trim();
  if (v === '') return null;
  if (/^(true|false)$/i.test(v)) return /^true$/i.test(v);
  if (v.startsWith('"')) return JSON.parse(v);
  if (v.startsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}
function splitFlow(s) {
  const out = []; let cur = '', q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === '\\' && q === '"') { cur += s[++i]; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === ',') { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out.map(scalar).filter(x => x !== null);
}
module.exports = function parseYaml(text) {
  const obj = {}; let listKey = null;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const item = /^\s+-\s*(.*)$/.exec(raw);
    if (item && listKey) { obj[listKey].push(scalar(item[1])); continue; }
    const m = /^([^:#]+?):\s*(.*)$/.exec(raw);
    if (!m) throw new Error('cannot read line: ' + raw);
    const k = m[1].trim(), v = m[2].trim();
    listKey = null;
    if (v === '') { obj[k] = []; listKey = k; }
    else if (v.startsWith('[')) obj[k] = splitFlow(v.replace(/^\[|\]$/g, ''));
    else obj[k] = scalar(v);
  }
  return obj;
};
