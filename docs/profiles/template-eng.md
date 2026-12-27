---
name: "English"
program: ["program", "main"]
sub: ["sub", "subroutine", "function", "procedure"]
includable: ["includable", "include"]
if: ["if"]
then: ["then"]
elif: ["elif", "elsif", "elseif", "else if"]
else: ["else"]
end: ["end", "endif", "endcase", "endfor", "endforeach", "endwhile", "endloop", "endswitch", "endtry", "endparallel", "fi", "esac", "done", "wend", "next"]
case: ["case", "switch", "select case", "select"]
of: ["of", "do"]
when: ["when", "of"]
default: ["default", "otherwise", "else"]
for: ["for"]
to: ["to"]
step: ["by", "step"]
foreach: ["foreach", "for each"]
in: ["in"]
while: ["while"]
do: ["do"]
repeat: ["repeat"]
until: ["until"]
loop: ["loop", "forever", "endless", "do forever"]
call: ["call"]
jumps: ["leave", "return", "exit", "throw", "break", "continue", "raise", "goto"]
parallel: ["parallel"]
thread: ["thread"]
try: ["try"]
catch: ["catch", "except"]
finally: ["finally"]
input: "INPUT"
output: "OUTPUT"
label-true: "T"
label-false: "F"
label-try: "try"
label-catch: "catch"
label-finally: "finally"
---

# NSD language profile: English (`syntax=eng`)

This note gives the keywords of the pseudocode for `syntax=eng`. The plugin reads every note named `template-<code>.md` in its profiles folder (Settings → NSD Diagrams → Language profiles folder). The code is the part of the file name after `template-`.

How to edit:
- Each key is a list of words. The first word is used in examples; any word of the list is accepted. Case does not matter. A word can have spaces (`else if`).
- English words are always accepted too, so a key can stay empty.
- Put words like `yes`, `no`, `on`, `off` in quotes, or YAML reads them as true/false.
- `input` and `output` are the words for INPUT and OUTPUT. `label-…` are the texts drawn in the IF and TRY boxes.
- `codes` (optional): other names for `syntax=`, for example `codes: ["pl", "polski"]`.
- After a change the plugin reloads the profile. A diagram that is already open is drawn again when you reopen the note.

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

## Example

```nsd
syntax=eng
INPUT a, b
while a <> b
  if a > b then
    a <- a - b
  else
    b <- b - a
  end
end
for i <- 1 to 3
  OUTPUT i * a
end
```
