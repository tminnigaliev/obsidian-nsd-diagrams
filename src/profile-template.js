// Builds a language profile note (template-<code>.md) from a keyword table.
const { ENG, WORD_KEYS, LABEL_KEYS, rawProfile } = require('./keywords');

// What each key means: the Structorizer element it stands for, and the English words.
const DOC = {
  program: 'Header of the main program: `program Name`', sub: 'Header of a subroutine: `sub name(a, b)`', includable: 'Header of an includable diagram',
  if: 'IF: `if C then`', then: 'optional word after the IF condition', elif: 'IF … else IF in one line', else: 'else branch of IF',
  end: 'closes any block', case: 'CASE: `case E`', of: 'optional word after the CASE expression', when: 'a CASE branch: `when 1, 2`', default: 'the default CASE branch',
  for: 'FOR: `for i <- 1 to 10 by 2`', to: 'the word between the start and the end of FOR', step: 'the step word of FOR', foreach: 'FOR-IN: `foreach x in L`',
  in: 'the word between the variable and the list of FOR-IN', while: 'WHILE: `while C`', do: 'optional word after a loop header',
  repeat: 'REPEAT … until C (start)', until: 'REPEAT … until C (end)', loop: 'endless loop', call: 'CALL: `call proc(a)`',
  jumps: 'JUMP words: leave, return, exit, throw, …', parallel: 'PARALLEL', thread: 'one thread of PARALLEL',
  try: 'TRY', catch: 'catch branch of TRY', finally: 'finally branch of TRY',
};

const q = (s) => JSON.stringify(String(s));

function frontMatter(code, K) {
  const lines = ['---', `name: ${q(K.name || code)}`];
  for (const k of WORD_KEYS) lines.push(`${k}: [${(K[k] || []).map(q).join(', ')}]`);
  lines.push(`input: ${q(K.input)}`, `output: ${q(K.output)}`);
  const lab = K.labels || {};
  for (const [k, lk] of Object.entries(LABEL_KEYS)) lines.push(`${k}: ${q(lab[lk])}`);
  lines.push('---');
  return lines.join('\n');
}

function first(K, k, dflt) { return (K[k] && K[k][0]) || dflt; }

// A small example written with the first word of each keyword.
function example(code, K) {
  const w = (k, d) => first(K, k, d);
  return [
    `syntax=${code}`,
    `${K.input || 'INPUT'} a, b`,
    `${w('while', 'while')} a <> b`,
    `  ${w('if', 'if')} a > b ${w('then', 'then')}`,
    '    a <- a - b',
    `  ${w('else', 'else')}`,
    '    b <- b - a',
    `  ${w('end', 'end')}`,
    `${w('end', 'end')}`,
    `${w('for', 'for')} i <- 1 ${w('to', 'to')} 3`,
    `  ${K.output || 'OUTPUT'} i * a`,
    `${w('end', 'end')}`,
  ].join('\n');
}

function profileNote(code, K) {
  K = K || rawProfile(code);
  const rows = WORD_KEYS.map(k => `| \`${k}\` | ${DOC[k] || ''} | ${(ENG[k] || []).map(x => '`' + x + '`').join(', ')} |`);
  return `${frontMatter(code, K)}

# NSD language profile: ${K.name || code} (\`syntax=${code}\`)

This note gives the keywords of the pseudocode for \`syntax=${code}\`. The plugin reads every note named \`template-<code>.md\` in its profiles folder (Settings → NSD Diagrams → Language profiles folder). The code is the part of the file name after \`template-\`.

How to edit:
- Each key is a list of words. The first word is used in examples; any word of the list is accepted. Case does not matter. A word can have spaces (\`else if\`).
- English words are always accepted too, so a key can stay empty.
- Put words like \`yes\`, \`no\`, \`on\`, \`off\` in quotes, or YAML reads them as true/false.
- \`input\` and \`output\` are the words for INPUT and OUTPUT. \`label-…\` are the texts drawn in the IF and TRY boxes.
- \`codes\` (optional): other names for \`syntax=\`, for example \`codes: ["pl", "polski"]\`.
- After a change the plugin reloads the profile. A diagram that is already open is drawn again when you reopen the note.

| Key | Structorizer element | English words |
|---|---|---|
${rows.join('\n')}

## Example

\`\`\`nsd
${example(code, K)}
\`\`\`
`;
}

module.exports = { profileNote, example, DOC };
