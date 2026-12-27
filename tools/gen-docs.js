// node tools/gen-docs.js  -> docs/examples/*.md + docs/examples/img/*.svg + docs/keywords.md
// Examples come from test/samples.js; the keyword table comes from src/keywords.js.
const fs = require('fs'), path = require('path');
require('./pack-profiles'); // first: src/bundled-profiles.js must be fresh before keywords.js loads it
const core = require('../src/core');
const samples = require('../test/samples');
const KW = require('../src/keywords');
const LANGS = Object.fromEntries(['eng', 'deu', 'fra', 'spa', 'nld', 'rus', 'ukr'].map(l => [l, KW.rawProfile(l)]));
const ALIASES = Object.fromEntries([['eng', KW.ENG_CODES], ...KW.bundled().map(b => [b.code, b.codes])]);

const ROOT = path.join(__dirname, '..');
const EX = path.join(ROOT, 'docs', 'examples');
const IMG = path.join(EX, 'img');
fs.mkdirSync(IMG, { recursive: true });

const FS = 14;
const measure = (s) => [...s].length * FS * 0.6; // monospace, generous
const FONT = 'DejaVu Sans Mono, Menlo, Consolas, monospace';

const LIST = [
  ['structorizer-all', 'structorizer', 'Structorizer pseudocode (English)', 'All element types: instruction, IF, CASE, FOR, FOR-IN, WHILE, REPEAT, endless loop, CALL, jumps, PARALLEL, TRY; several routines in one block; colours and tooltips.'],
  ['structorizer-basic', 'structorizer-short', 'Structorizer pseudocode: a short example', 'Euclid’s algorithm with a title option.'],
  ['deu', 'pseudocode-deu', 'Pseudocode: Deutsch (syntax=deu)', 'Structorizer keywords of the German locale: Eingabe, Ausgabe, für … bis … Schritt, für alle … in, solange, bis.'],
  ['fra', 'pseudocode-fra', 'Pseudocode: Français (syntax=fra)', 'Structorizer keywords of the French locale: lire, écrire, pour … à … , pas =, pour tout … en, tant que, jusqu’à.'],
  ['spa', 'pseudocode-spa', 'Pseudocode: Español (syntax=spa)', 'Structorizer keywords of the Spanish locale: LEER, ESCRIBIR, para … hasta … paso, para cada … de, mientras, hasta que.'],
  ['nld', 'pseudocode-nld', 'Pseudocode: Nederlands (syntax=nld)', 'Structorizer keywords of the Dutch locale: INVOER, UITVOER, voor … tot … stap, voorelke … in, zolang, totdat.'],
  ['rus', 'pseudocode-rus', 'Pseudocode: Русский (syntax=rus)', 'Structorizer keywords of the Russian locale: вводить, записать, для … до … шаг, для всех … из, пока, до.'],
  ['ukr', 'pseudocode-ukr', 'Pseudocode: Українська (syntax=ukr)', 'Structorizer has no Ukrainian locale; the plugin uses: ввести, вивести, для … до … крок, для всіх … з, поки, до.'],
  ['xml', 'nsd-file', 'Structorizer .nsd files (XML)', 'Paste the XML of a .nsd file into the block, or point to a vault file with file="diagram.nsd". Colours, comments and disabled elements are kept.'],
  ['python', 'python', 'Python', 'def → subroutine, top-level code → main program, range() → counting loop, print/input → OUTPUT/INPUT, match → CASE.'],
  ['parallel-python', 'python-parallel', 'Python: PARALLEL pseudocode', 'parallel: with thread: blocks (not real Python).'],
  ['c', 'c', 'C', 'Functions → subroutines, main → program, simple for loops → counting loops, printf/scanf → OUTPUT/INPUT, switch → CASE.'],
  ['c-fragment', 'c-fragment', 'C: a fragment without a function', 'Statements without a function are drawn as one program.'],
  ['parallel-c', 'c-parallel', 'C: PARALLEL pseudocode', 'parallel { thread { … } thread { … } } (not real C).'],
  ['cpp', 'cpp', 'C++', 'Class methods → Class.method, range-for → FOR-IN, cin/cout → INPUT/OUTPUT, try/catch → TRY.'],
  ['java', 'java', 'Java', 'Methods inside classes, Scanner → INPUT, System.out → OUTPUT, arrow switch (case 1 ->).'],
  ['csharp', 'csharp', 'C#', 'Namespaces and classes, Console.ReadLine/WriteLine, foreach, expression-bodied methods (=>).'],
  ['js', 'javascript', 'JavaScript / TypeScript', 'Script code → main program, functions and arrow functions → subroutines, for…of → FOR-IN, prompt/console.log; semicolons optional.'],
  ['go', 'go', 'Go', 'func, for in all its forms (counting, while, endless, range), switch without break, fmt.Scan/Println.'],
  ['rust', 'rust', 'Rust', 'fn, for in ranges (0..n, 1..=n, .rev()), loop, match → CASE, println!, the last expression → return.'],
  ['kotlin', 'kotlin', 'Kotlin', 'fun (also = expression), ranges (1..n, until, downTo, step), when → CASE, readLine/println.'],
  ['swift', 'swift', 'Swift', 'func, top-level code → main program, ranges (0..<n, 1...n, stride), guard, repeat-while, do/catch.'],
  ['pascal', 'pascal', 'Pascal / Delphi', 'program/procedure/function, begin…end, for…to/downto, repeat…until, case…of, try…except, readln/writeln.'],
  ['basic', 'basic', 'BASIC (QBasic, FreeBASIC, Visual Basic)', 'Line numbers and REM are ignored; FOR…NEXT, DO…LOOP UNTIL, SELECT CASE, single-line IF, SUB/FUNCTION, PRINT/INPUT.'],
  ['lua', 'lua', 'Lua', 'function/local function, numeric and generic for, repeat…until, io.read/print.'],
  ['ruby', 'ruby', 'Ruby', 'def, n.times / each / upto blocks → loops, statement modifiers (x if c), case/when, begin/rescue/ensure, gets/puts.'],
  ['octave', 'octave', 'GNU Octave / MATLAB', 'Script code and functions, for i = a:s:b, do…until, switch/case/otherwise, input/disp/printf.'],
  ['parallel-octave', 'octave-parallel', 'Octave: PARALLEL pseudocode', 'parallel / thread / end (not real Octave).'],
];

let index = '# Examples\n\nEach page shows the source of an `nsd` code block and the diagram it gives. In Obsidian the block itself is drawn; the SVG picture below it is for reading the page elsewhere (GitHub, a browser).\n\n| Page | Syntax |\n|---|---|\n';
for (const [key, file, title, intro] of LIST) {
  const src = samples[key];
  if (!src) throw new Error('no sample ' + key);
  const { opts, body } = core.readOptions(src);
  const syntax = core.normSyntax(opts.syntax) || 'structorizer';
  const ds = core.render(core.toModel(body, syntax, core.parseOpts(opts, {})), { measure, fontFamily: FONT, fontSize: FS, background: '#ffffff', color: '#222' }, opts);
  let md = `# ${title}\n\n${intro}\n\nSource (in Obsidian this block is drawn as the diagram):\n\n\`\`\`nsd\n${src}\n\`\`\`\n\nResult:\n\n`;
  ds.forEach((d, k) => {
    const name = `${file}${ds.length > 1 ? '-' + (k + 1) : ''}.svg`;
    fs.writeFileSync(path.join(IMG, name), d.svg);
    md += `![${title} ${k + 1}](img/${name})\n`;
  });
  fs.writeFileSync(path.join(EX, file + '.md'), md);
  index += `| [${title}](${file}.md) | \`${opts.syntax || 'Structorizer (default)'}\` |\n`;
}
fs.writeFileSync(path.join(EX, 'README.md'), index);

// keyword cross-table
const order = ['eng', 'deu', 'fra', 'spa', 'nld', 'rus', 'ukr'];
const rows = [
  ['Header: program', 'program'], ['Header: subroutine', 'sub'], ['Header: includable', 'includable'],
  ['IF', 'if'], ['… then (optional)', 'then'], ['ELSE IF', 'elif'], ['ELSE', 'else'], ['end of a block', 'end'],
  ['CASE', 'case'], ['CASE branch', 'when'], ['CASE default branch', 'default'],
  ['FOR (counting)', 'for'], ['… to', 'to'], ['… step', 'step'], ['FOR-IN', 'foreach'], ['… in', 'in'],
  ['WHILE', 'while'], ['REPEAT (opening line)', 'repeat'], ['REPEAT (closing line: until)', 'until'], ['endless loop', 'loop'],
  ['CALL', 'call'], ['jumps (leave, return, exit, throw)', 'jumps'],
  ['PARALLEL', 'parallel'], ['PARALLEL branch', 'thread'], ['TRY', 'try'], ['… catch', 'catch'], ['… finally', 'finally'],
];
let kt = '# Pseudocode keywords\n\nGenerated from `src/keywords.js` (English) and the profiles `profiles/template-*.md` (all other languages). Words of the columns `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, jumps and input/output are the locale defaults of Structorizer (Ukrainian: chosen for this plugin, Structorizer has no Ukrainian locale). Block words (`if … end`, `repeat`, `loop`, …) are this plugin’s own. **English words work in every language.** Keywords are case-insensitive.\n\n';
kt += '| Element | ' + order.map(l => `${LANGS[l].name} \`${l}\``).join(' | ') + ' |\n|---|' + order.map(() => '---').join('|') + '|\n';
for (const [label, k] of rows) kt += `| ${label} | ` + order.map(l => LANGS[l][k].map(w => '`' + w + '`').join(', ')).join(' | ') + ' |\n';
kt += '| input / output (shown as written) | ' + order.map(l => `\`${LANGS[l].input}\` / \`${LANGS[l].output}\``).join(' | ') + ' |\n';
kt += '| IF labels (true / false) | ' + order.map(l => `${LANGS[l].labels.T} / ${LANGS[l].labels.F}`).join(' | ') + ' |\n';
kt += '\nAccepted values of `syntax=`:\n\n' + order.map(l => `- ${LANGS[l].name}: ${ALIASES[l].map(a => '`' + a + '`').join(', ')}`).join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'docs', 'keywords.md'), kt);
console.log('examples:', LIST.length, '→', EX);


// docs/profiles: README with all keys, and template-eng.md (the English words as a profile, to copy).
const { profileNote, DOC } = require('../src/profile-template');
const PROF = path.join(ROOT, 'docs', 'profiles');
fs.mkdirSync(PROF, { recursive: true });
fs.writeFileSync(path.join(PROF, 'template-eng.md'), profileNote('eng'));
const shipped = KW.languages().filter(l => l.source === 'plugin');
let pr = `# Language profiles

English is built into the plugin. Every other pseudocode language is a **profile**: a note \`template-<code>.md\` whose YAML front matter lists the keywords. \`syntax=<code>\` then uses them. The code is the part of the file name after \`template-\`.

Profiles come from two places, and the plugin reads both the same way:

1. **The profiles of the plugin.** They are the files in [profiles/](../../profiles) of this repository and are packed into \`main.js\` when the plugin is built, so they work right after installation.
2. **The profiles folder of your vault** (setting **Language profiles folder**, default \`nsd-languages/\`). A note there adds a language, or replaces the plugin's profile with the same code. The plugin reads a note again when you save it.

To change the words of a language, copy its file into the profiles folder of your vault (the settings button **Copy** does it for all languages) and edit it there. To add a language, copy any file, rename it to \`template-<new code>.md\` and translate the words. Example: [template-pol.md](template-pol.md) (Polish).

| Profile | Language | Other codes for \`syntax=\` |
|---|---|---|
| [template-eng.md](template-eng.md) | English (built in; a copy to edit) | ${KW.ENG_CODES.filter(c => c !== 'eng').map(c => '`' + c + '`').join(', ')} |
${shipped.map(l => `| [template-${l.code}.md](../../profiles/template-${l.code}.md) | ${l.name} | ${ALIASES[l.code].filter(c => c !== l.code).map(c => '`' + c + '`').join(', ')} |`).join('\n')}
| [template-pol.md](template-pol.md) | Polski (an example of a new language, not in the plugin) | \`pl\`, \`polski\` |

## Keys

Each key is a list of words: \`if: ["wenn", "falls"]\`. Any word of the list is accepted, the first one is used in examples. Case does not matter; a word can have spaces (\`"else if"\`). A key that is left out (or empty) keeps only the English words, which are accepted in every language.

| Key | Structorizer element | English words |
|---|---|---|
${KW.WORD_KEYS.map(k => `| \`${k}\` | ${DOC[k]} | ${KW.ENG[k].map(w => '`' + w + '`').join(', ')} |`).join('\n')}
| \`input\`, \`output\` | the words shown for INPUT and OUTPUT (one word each) | \`INPUT\`, \`OUTPUT\` |
| \`label-true\`, \`label-false\` | the texts in the two IF triangles | \`T\`, \`F\` |
| \`label-try\`, \`label-catch\`, \`label-finally\` | the texts of the TRY bands | \`try\`, \`catch\`, \`finally\` |
| \`name\` | the name of the language in the settings | |
| \`codes\` | other names for \`syntax=\` | |

Put words such as \`yes\`, \`no\`, \`on\`, \`off\` in quotes, or YAML may read them as true/false. The settings of the plugin list the loaded profiles and the errors in them (an unknown key, a word read as true/false, a code taken by a programming language such as \`c\` or \`go\`).
`;
fs.writeFileSync(path.join(PROF, 'README.md'), pr);
console.log('profiles docs →', PROF);
