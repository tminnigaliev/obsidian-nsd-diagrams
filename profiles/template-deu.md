---
name: "Deutsch"
codes: ["de", "ger", "german", "deutsch"]
program: ["programm", "hauptprogramm"]
sub: ["unterprogramm", "funktion", "prozedur"]
includable: ["einbindbar", "bibliothek"]
if: ["wenn", "falls"]
then: ["dann"]
elif: ["sonst wenn", "sonstwenn", "sonst falls"]
else: ["sonst"]
end: ["ende"]
case: ["auswahl", "fallunterscheidung"]
of: ["von"]
when: ["fall", "bei"]
default: ["sonst", "andernfalls"]
for: ["für"]
to: ["bis"]
step: ["schritt"]
foreach: ["für alle", "für jedes", "für jede", "für jeden"]
in: ["in", "aus"]
while: ["solange"]
do: ["tue", "mache"]
repeat: ["wiederhole"]
until: ["bis"]
loop: ["endlos", "immer", "schleife"]
call: ["aufruf", "rufe"]
jumps: ["verlasse", "zurück", "beende", "eskaliere"]
parallel: ["parallel", "gleichzeitig"]
thread: ["zweig", "faden"]
try: ["versuche"]
catch: ["fange", "fehler"]
finally: ["schließlich", "abschließend"]
input: "Eingabe"
output: "Ausgabe"
label-true: "W"
label-false: "F"
label-try: "versuche"
label-catch: "fange"
label-finally: "schließlich"
---

# NSD language profile: Deutsch (`syntax=deu`)

This profile comes with the plugin. The words of `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, the jumps and input/output are the defaults of the Structorizer locale for this language. The block words (`if … end`, `case`, `repeat`, `loop`, …) were chosen for this plugin.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=deu
programm Notenrechner
Eingabe punkte
wenn punkte >= 90 dann
  note <- 1
sonst wenn punkte >= 75 dann
  note <- 2
sonst
  note <- 3
ende
für i <- 1 bis 10 Schritt 2
  Ausgabe i
ende
für alle x in liste
  Ausgabe x
ende
solange punkte > 0
  punkte <- punkte - 10
ende
wiederhole
  punkte <- punkte + 1
bis punkte >= 5
auswahl note
  fall 1
    Ausgabe "sehr gut"
  fall 2, 3
    Ausgabe "gut"
  sonst
    Ausgabe "?"
ende
versuche
  x <- 1 / punkte
fange e
  Ausgabe e
schließlich
  Ausgabe "fertig"
ende
endlos
  aufruf schritt(x)
  wenn x > 9 dann
    verlasse
  ende
ende
zurück note
```
