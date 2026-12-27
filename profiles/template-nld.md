---
name: "Nederlands"
codes: ["nl", "dut", "dutch", "nederlands"]
program: ["programma"]
sub: ["subprogramma", "functie", "procedure"]
includable: ["invoegbaar", "bibliotheek"]
if: ["als"]
then: ["dan"]
elif: ["anders als"]
else: ["anders"]
end: ["einde"]
case: ["in-geval", "keuze"]
of: ["van"]
when: ["geval", "bij"]
default: ["anderszins", "anders"]
for: ["voor"]
to: ["tot"]
step: ["stap"]
foreach: ["voorelke", "voor elke", "voor alle"]
in: ["in", "uit"]
while: ["zolang"]
do: ["doe"]
repeat: ["herhaal"]
until: ["totdat"]
loop: ["altijd", "lus"]
call: ["roep", "aanroep"]
jumps: ["verlaten", "teruggeven"]
parallel: ["parallel"]
thread: ["draad"]
try: ["probeer"]
catch: ["vang"]
finally: ["tenslotte", "ten slotte"]
input: "INVOER"
output: "UITVOER"
label-true: "W"
label-false: "O"
label-try: "probeer"
label-catch: "vang"
label-finally: "tenslotte"
---

# NSD language profile: Nederlands (`syntax=nld`)

This profile comes with the plugin. The words of `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, the jumps and input/output are the defaults of the Structorizer locale for this language. The block words (`if … end`, `case`, `repeat`, `loop`, …) were chosen for this plugin.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=nld
programma Gemiddelde
INVOER n
als n > 0 dan
  UITVOER "positief"
anders
  UITVOER "niet positief"
einde
voor i <- 1 tot n stap 2
  UITVOER i
einde
voorelke x in lijst
  UITVOER x
einde
zolang n > 0
  n <- n - 1
einde
herhaal
  n <- n + 1
totdat n >= 3
in-geval n
  bij 1
    UITVOER "een"
  anderszins
    UITVOER "ander"
einde
```
