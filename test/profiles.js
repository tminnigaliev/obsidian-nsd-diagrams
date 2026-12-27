// node test/profiles.js
// 1. The plugin's profiles (profiles/template-*.md, packed into src/bundled-profiles.js) load without errors.
// 2. A vault copy of a plugin profile gives the same model; an edited copy replaces the words.
// 3. English as a profile (template-eng.md) round-trips.
// 4. The Polish example profile works; bad profiles give readable errors.
require('../tools/pack-profiles');
const fs = require('fs'), path = require('path');
const core = require('../src/core');
const KW = require('../src/keywords');
const { profileNote } = require('../src/profile-template');
const parseYaml = require('../src/mini-yaml');
const samples = require('./samples');

let fails = 0;
const check = (ok, msg) => { console.log(ok ? 'ok   ' : 'FAIL ', msg); if (!ok) fails++; };
const model = (src) => {
  const { opts, body } = core.readOptions(src);
  return JSON.stringify(core.toModel(body, core.normSyntax(opts.syntax) || 'structorizer', core.parseOpts(opts, {})));
};
const exampleOf = (text) => /```nsd\r?\n([\s\S]*?)```/.exec(text)[1];
const vault = (code, text) => core.profileFromNote(`nsd-languages/template-${code}.md`, text, parseYaml);

// 1. plugin profiles
const shipped = KW.bundled();
check(shipped.map(b => b.code).sort().join() === 'deu,fra,nld,rus,spa,ukr', 'plugin profiles: ' + shipped.map(b => b.code).join(', '));
for (const b of shipped) check(b.profile && !b.errors.length, `${b.code}: loads without errors ${JSON.stringify(b.errors)}`);
for (const [s, c] of [['de', 'deu'], ['Deutsch', 'deu'], ['ru', 'rus'], ['русский', 'rus'], ['uk', 'ukr'], ['es', 'spa'], ['nl', 'nld'], ['fr', 'fra'], ['eng', 'structorizer'], ['pseudo', 'structorizer'], ['Python', 'python']])
  check(core.normSyntax(s) === c, `syntax=${s} -> ${c}`);
check(core.languages().map(l => l.code + ':' + l.source).join() === 'eng:built-in,deu:plugin,fra:plugin,nld:plugin,rus:plugin,spa:plugin,ukr:plugin', 'languages(): ' + core.languages().map(l => l.code).join(', '));

// 2. vault copies
for (const b of shipped) {
  core.setUserProfiles([]);
  const before = model(samples[b.code]);
  const exBefore = model(exampleOf(KW.bundledText(b.code)));
  core.setUserProfiles([vault(b.code, KW.bundledText(b.code))]);
  check(core.languages().find(l => l.code === b.code).source === 'vault', `${b.code}: vault copy replaces the plugin profile`);
  check(model(samples[b.code]) === before && model(exampleOf(KW.bundledText(b.code))) === exBefore, `${b.code}: same model from the vault copy`);
}
const edited = KW.bundledText('deu').replace('if: ["wenn", "falls"]', 'if: ["falls"]');
core.setUserProfiles([vault('deu', edited)]);
const ed = JSON.parse(model('syntax=deu\nfalls a dann\n  b <- 1\nende\nwenn a dann'));
check(ed[0].body[0].type === 'if' && ed[0].body[1].type === 'instr', 'edited deu: "falls" opens IF, "wenn" is no longer a keyword');
core.setUserProfiles([]);
check(JSON.parse(model('syntax=deu\nwenn a dann\n  b <- 1\nende'))[0].body[0].type === 'if', 'after removing the vault copy, "wenn" works again');

// 3. English as a profile
const engNote = profileNote('eng');
const eng = vault('eng', engNote);
check(eng.profile && !eng.errors.length, 'eng: template-eng.md loads ' + JSON.stringify(eng.errors));
const engBefore = model(samples['structorizer-all']);
core.setUserProfiles([eng]);
check(model(samples['structorizer-all']) === engBefore, 'eng: same model with template-eng.md');
check(JSON.parse(model(exampleOf(engNote))).length === 1, 'eng: template example renders');
core.setUserProfiles([]);

// 4. Polish
const polText = fs.readFileSync(path.join(__dirname, '..', 'docs', 'profiles', 'template-pol.md'), 'utf8');
const pol = vault('pol', polText);
check(pol.profile && !pol.errors.length, 'pol: loads ' + JSON.stringify(pol.errors));
core.setUserProfiles([pol]);
for (const s of ['pol', 'pl', 'Polski']) check(core.normSyntax(s) === 'pol', `syntax=${s} -> pol`);
const polModel = JSON.parse(model(exampleOf(polText)));
check(polModel[0].body[1].type === 'while' && polModel[0].body[1].body[0].type === 'if', 'pol: example gives while > if');
check(polModel[0].labels.F === 'N', 'pol: label-false = N');
const forM = JSON.parse(model('syntax=pol\ndla i <- 1 do 10 krok 2\n  wypisz i\nkoniec\npowtarzaj\n  x <- x + 1\naż x > 5'));
check(forM[0].body[0].type === 'for' && forM[0].body[1].type === 'repeat', 'pol: for / repeat');
core.setUserProfiles([]);
let unknown = false; try { core.normSyntax('pol'); } catch (e) { unknown = true; }
check(unknown, 'after removing the profile, syntax=pol is unknown');

// errors
const bad = (text) => vault('xx', text).errors;
check(bad('no front matter').length === 1, 'no front matter -> error');
check(bad('---\nif: [wenn]\nfoo: [x]\n---\n').some(e => /unknown keys: foo/.test(e)), 'unknown key -> error');
check(bad('---\nif: [true]\n---\n').some(e => /quotes/.test(e)), 'boolean word -> hint to quote it');
check(vault('c', '---\nif: [wenn]\n---\n').errors.some(e => /programming-language/.test(e)), 'template-c.md -> reserved code');
check(core.profileFromNote('notes.md', '---\n---\n', parseYaml) === null, 'other file names are ignored');

console.log(fails ? `${fails} failure(s)` : 'all ok');
process.exit(fails ? 1 : 0);
