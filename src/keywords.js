// Keywords of the Structorizer-style pseudocode.
// English is built in. Every other language is a profile: a note template-<code>.md whose YAML
// front matter lists the words. Profiles come from two places, read by the same code:
//   1. profiles/template-*.md of the plugin (packed into src/bundled-profiles.js by tools/pack-profiles.js);
//   2. the profiles folder of the vault (main.js reads them); a vault file replaces a plugin file with the same code.
// English words are accepted in every language.

const parseMiniYaml = require('./mini-yaml');
const BUNDLED_TEXT = require('./bundled-profiles');

const ENG = {
  name: 'English',
  program: ['program', 'main'], sub: ['sub', 'subroutine', 'function', 'procedure'], includable: ['includable', 'include'],
  if: ['if'], then: ['then'], elif: ['elif', 'elsif', 'elseif', 'else if'], else: ['else'],
  end: ['end', 'endif', 'endcase', 'endfor', 'endforeach', 'endwhile', 'endloop', 'endswitch', 'endtry', 'endparallel', 'fi', 'esac', 'done', 'wend', 'next'],
  case: ['case', 'switch', 'select case', 'select'], of: ['of', 'do'], when: ['when', 'of'], default: ['default', 'otherwise', 'else'],
  for: ['for'], to: ['to'], step: ['by', 'step'], foreach: ['foreach', 'for each'], in: ['in'], while: ['while'], do: ['do'],
  repeat: ['repeat'], until: ['until'], loop: ['loop', 'forever', 'endless', 'do forever'],
  call: ['call'], jumps: ['leave', 'return', 'exit', 'throw', 'break', 'continue', 'raise', 'goto'],
  parallel: ['parallel'], thread: ['thread'], try: ['try'], catch: ['catch', 'except'], finally: ['finally'],
  input: 'INPUT', output: 'OUTPUT',
  labels: { T: 'T', F: 'F', try: 'try', catch: 'catch', finally: 'finally' },
};
const ENG_CODES = ['eng', 'en', 'english', 'structorizer', 'nsd', 'pseudo', 'pseudocode', 'default'];

const WORD_KEYS = Object.keys(ENG).filter(k => Array.isArray(ENG[k]));
const LABEL_KEYS = { 'label-true': 'T', 'label-false': 'F', 'label-try': 'try', 'label-catch': 'catch', 'label-finally': 'finally' };
const OTHER_KEYS = ['name', 'codes', 'input', 'output', 'labels', 'tags', 'aliases', 'cssclasses'];
// Codes a profile may not take: the programming-language syntaxes (core.js fills this set).
const RESERVED = new Set();

function words(v, key, errs) {
  if (v == null) return [];
  const list = Array.isArray(v) ? v : String(v).split(',');
  const out = [];
  for (const w of list) {
    if (w == null) continue;
    if (typeof w === 'boolean') errs.push(`"${key}": a value was read as ${w}; put the word in quotes`);
    const s = String(w).trim().replace(/\s+/g, ' ');
    if (s) out.push(s.toLowerCase());
  }
  return out;
}

// data: the parsed YAML front matter. Returns { profile, codes, errors }.
function profileFromData(code, data) {
  const errors = [];
  code = String(code || '').trim().toLowerCase();
  if (!/^[\p{L}\p{N}_-]+$/u.test(code)) errors.push(`bad language code "${code}"`);
  if (!data || typeof data !== 'object') return { profile: null, codes: [], errors: ['no YAML front matter with keywords'] };
  const p = { name: data.name ? String(data.name) : code };
  for (const k of WORD_KEYS) p[k] = words(data[k], k, errors);
  const one = (k, dflt) => {
    const v = data[k];
    if (v == null || v === '') return dflt;
    if (typeof v === 'boolean') errors.push(`"${k}": the value was read as ${v}; put it in quotes`);
    return String(Array.isArray(v) ? v[0] : v).trim() || dflt;
  };
  p.input = one('input', ENG.input);
  p.output = one('output', ENG.output);
  p.labels = Object.assign({}, ENG.labels);
  if (data.labels && typeof data.labels === 'object') for (const [k, v] of Object.entries(data.labels)) if (k in p.labels && v != null) p.labels[k] = String(v);
  for (const [k, lk] of Object.entries(LABEL_KEYS)) if (data[k] != null && data[k] !== '') p.labels[lk] = one(k, p.labels[lk]);
  const unknown = Object.keys(data).filter(k => !WORD_KEYS.includes(k) && !(k in LABEL_KEYS) && !OTHER_KEYS.includes(k));
  if (unknown.length) errors.push(`unknown keys: ${unknown.join(', ')}`);
  if (!WORD_KEYS.some(k => p[k].length)) errors.push('no keywords found');
  const codes = [...new Set([code, ...words(data.codes, 'codes', errors)])];
  for (const c of codes) if (RESERVED.has(c)) errors.push(`"${c}" is a programming-language syntax and cannot be a profile code`);
  return { profile: p, codes, errors };
}

// A profile note: "template-<code>.md" with the keywords in its YAML front matter.
// Returns null for other file names, else { code, profile, codes, errors }.
function profileFromNote(fileName, text, parseYaml = parseMiniYaml) {
  const m = /^template-(.+?)\.md$/i.exec(String(fileName).split('/').pop());
  if (!m) return null;
  const code = m[1].toLowerCase();
  const fm = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(text);
  if (!fm) return { code, profile: null, codes: [], errors: ['no YAML front matter (--- … --- at the top of the file)'] };
  let data;
  try { data = parseYaml(fm[1]); } catch (e) { return { code, profile: null, codes: [], errors: ['YAML error: ' + (e && e.message || e)] }; }
  return Object.assign({ code }, profileFromData(code, data));
}

// ---- registry ----
let BUNDLED = null;     // [{ code, profile, codes, errors }] from the plugin's own profiles
let USER = [];          // the same, from the vault
let PROFILES = {}, CODES = {}, SOURCE = {};
const TABLES = new Map();

function bundled() {
  if (!BUNDLED) {
    BUNDLED = Object.entries(BUNDLED_TEXT).map(([code, text]) => profileFromNote(`template-${code}.md`, text));
    for (const b of BUNDLED) if (b.errors.length) console.warn(`[nsd] plugin profile ${b.code}: ${b.errors.join('; ')}`);
    rebuild();
  }
  return BUNDLED;
}

function rebuild() {
  PROFILES = {}; CODES = {}; SOURCE = {}; TABLES.clear();
  for (const c of ENG_CODES) CODES[c] = 'eng';
  SOURCE.eng = 'built-in';
  const add = (list, src) => {
    for (const { code, profile, codes } of list) {
      if (!profile || RESERVED.has(code)) continue;
      PROFILES[code] = profile; SOURCE[code] = src;
      for (const c of codes) if (!RESERVED.has(c)) CODES[c] = code;
    }
  };
  add(BUNDLED || [], 'plugin');
  add(USER, 'vault');
}

// profiles: [{ code, profile, codes }] read from the vault. Replaces the previous vault profiles.
function setUserProfiles(profiles) { bundled(); USER = profiles || []; rebuild(); }

// All pseudocode languages: [{ code, name, source: 'built-in' | 'plugin' | 'vault' }].
function languages() {
  bundled();
  return [{ code: 'eng', name: ENG.name, source: SOURCE.eng }, ...Object.keys(PROFILES).filter(c => c !== 'eng').sort()
    .map(code => ({ code, name: PROFILES[code].name, source: SOURCE[code] }))];
}

// Name from syntax= -> language code, or null.
function resolveLang(name) { bundled(); return CODES[String(name || '').trim().toLowerCase()] || null; }
function isLang(code) { bundled(); return code === 'eng' || !!PROFILES[code]; }
// The words of one language as written in its profile (without the English words).
function rawProfile(code) { bundled(); return PROFILES[code] || ENG; }
// Text of a plugin profile note, for copying into the vault.
function bundledText(code) { return BUNDLED_TEXT[code] || null; }

// Keyword table of a language: its words first, then the English words.
function table(lang) {
  bundled();
  if (TABLES.has(lang)) return TABLES.get(lang);
  const loc = PROFILES[lang] || ENG;
  let out;
  if (loc === ENG) out = ENG;
  else {
    out = { name: loc.name, labels: loc.labels, input: loc.input, output: loc.output, lang };
    for (const k of WORD_KEYS) out[k] = [...new Set([...(loc[k] || []), ...ENG[k]])];
  }
  TABLES.set(lang, out);
  return out;
}

module.exports = { ENG, ENG_CODES, WORD_KEYS, LABEL_KEYS, RESERVED, table, profileFromData, profileFromNote, setUserProfiles, languages, resolveLang, isLang, rawProfile, bundledText, bundled };
