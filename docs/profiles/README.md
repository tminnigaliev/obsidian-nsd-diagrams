# Language profiles

English is built into the plugin. Every other pseudocode language is a **profile**: a note `template-<code>.md` whose YAML front matter lists the keywords. `syntax=<code>` then uses them. The code is the part of the file name after `template-`.

Profiles come from two places, and the plugin reads both the same way:

1. **The profiles of the plugin.** They are the files in [profiles/](../../profiles) of this repository and are packed into `main.js` when the plugin is built, so they work right after installation.
2. **The profiles folder of your vault** (setting **Language profiles folder**, default `nsd-languages/`). A note there adds a language, or replaces the plugin's profile with the same code. The plugin reads a note again when you save it.

To change the words of a language, copy its file into the profiles folder of your vault (the settings button **Copy** does it for all languages) and edit it there. To add a language, copy any file, rename it to `template-<new code>.md` and translate the words. Example: [template-pol.md](template-pol.md) (Polish).

| Profile | Language | Other codes for `syntax=` |
|---|---|---|
| [template-eng.md](template-eng.md) | English (built in; a copy to edit) | `en`, `english`, `structorizer`, `nsd`, `pseudo`, `pseudocode`, `default` |
| [template-deu.md](../../profiles/template-deu.md) | Deutsch | `de`, `ger`, `german`, `deutsch` |
| [template-fra.md](../../profiles/template-fra.md) | Français | `fr`, `fre`, `french`, `français`, `francais` |
| [template-nld.md](../../profiles/template-nld.md) | Nederlands | `nl`, `dut`, `dutch`, `nederlands` |
| [template-rus.md](../../profiles/template-rus.md) | Русский | `ru`, `russian`, `русский` |
| [template-spa.md](../../profiles/template-spa.md) | Español | `es`, `spanish`, `español`, `espanol` |
| [template-ukr.md](../../profiles/template-ukr.md) | Українська | `uk`, `ua`, `ukrainian`, `українська` |
| [template-pol.md](template-pol.md) | Polski (an example of a new language, not in the plugin) | `pl`, `polski` |

## Keys

Each key is a list of words: `if: ["wenn", "falls"]`. Any word of the list is accepted, the first one is used in examples. Case does not matter; a word can have spaces (`"else if"`). A key that is left out (or empty) keeps only the English words, which are accepted in every language.

| Key | Structorizer element | English words |
|---|---|---|
| `program` | Header of the main program: `program Name` | `program`, `main` |
| `sub` | Header of a subroutine: `sub name(a, b)` | `sub`, `subroutine`, `function`, `procedure` |
| `includable` | Header of an includable diagram | `includable`, `include` |
| `if` | IF: `if C then` | `if` |
| `then` | optional word after the IF condition | `then` |
| `elif` | IF … else IF in one line | `elif`, `elsif`, `elseif`, `else if` |
| `else` | else branch of IF | `else` |
| `end` | closes any block | `end`, `endif`, `endcase`, `endfor`, `endforeach`, `endwhile`, `endloop`, `endswitch`, `endtry`, `endparallel`, `fi`, `esac`, `done`, `wend`, `next` |
| `case` | CASE: `case E` | `case`, `switch`, `select case`, `select` |
| `of` | optional word after the CASE expression | `of`, `do` |
| `when` | a CASE branch: `when 1, 2` | `when`, `of` |
| `default` | the default CASE branch | `default`, `otherwise`, `else` |
| `for` | FOR: `for i <- 1 to 10 by 2` | `for` |
| `to` | the word between the start and the end of FOR | `to` |
| `step` | the step word of FOR | `by`, `step` |
| `foreach` | FOR-IN: `foreach x in L` | `foreach`, `for each` |
| `in` | the word between the variable and the list of FOR-IN | `in` |
| `while` | WHILE: `while C` | `while` |
| `do` | optional word after a loop header | `do` |
| `repeat` | REPEAT … until C (start) | `repeat` |
| `until` | REPEAT … until C (end) | `until` |
| `loop` | endless loop | `loop`, `forever`, `endless`, `do forever` |
| `call` | CALL: `call proc(a)` | `call` |
| `jumps` | JUMP words: leave, return, exit, throw, … | `leave`, `return`, `exit`, `throw`, `break`, `continue`, `raise`, `goto` |
| `parallel` | PARALLEL | `parallel` |
| `thread` | one thread of PARALLEL | `thread` |
| `try` | TRY | `try` |
| `catch` | catch branch of TRY | `catch`, `except` |
| `finally` | finally branch of TRY | `finally` |
| `input`, `output` | the words shown for INPUT and OUTPUT (one word each) | `INPUT`, `OUTPUT` |
| `label-true`, `label-false` | the texts in the two IF triangles | `T`, `F` |
| `label-try`, `label-catch`, `label-finally` | the texts of the TRY bands | `try`, `catch`, `finally` |
| `name` | the name of the language in the settings | |
| `codes` | other names for `syntax=` | |

Put words such as `yes`, `no`, `on`, `off` in quotes, or YAML may read them as true/false. The settings of the plugin list the loaded profiles and the errors in them (an unknown key, a word read as true/false, a code taken by a programming language such as `c` or `go`).
