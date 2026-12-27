---
name: "Polski"
codes: ["pl", "polski"]
program: ["program"]
sub: ["podprogram", "funkcja", "procedura"]
if: ["jeżeli", "jeśli"]
then: ["to"]
elif: ["w przeciwnym razie jeżeli", "wpp jeżeli"]
else: ["w przeciwnym razie", "wpp"]
end: ["koniec"]
case: ["wybór"]
when: ["przypadek"]
default: ["inaczej"]
for: ["dla"]
to: ["do"]
step: ["krok"]
foreach: ["dla każdego"]
in: ["z", "w"]
while: ["dopóki"]
do: ["wykonuj"]
repeat: ["powtarzaj"]
until: ["aż"]
loop: ["zawsze"]
call: ["wywołaj"]
jumps: ["wyjdź", "zwróć", "przerwij", "rzuć"]
parallel: ["równolegle"]
thread: ["wątek"]
try: ["spróbuj"]
catch: ["przechwyć"]
finally: ["na koniec"]
input: "wczytaj"
output: "wypisz"
label-true: "T"
label-false: "N"
---

# NSD language profile: Polski (`syntax=pol`)

An example of a profile for a language that the plugin does not have built in. Copy this file into the profiles folder of your vault (default: `nsd-languages/`). Then `syntax=pol`, `syntax=pl` and `syntax=polski` work.

Keys that a language does not need can be left out: English words are always accepted.

## Example

```nsd
syntax=pol
title="Algorytm Euklidesa"
wczytaj a, b
dopóki a <> b
  jeżeli a > b to
    a <- a - b
  w przeciwnym razie
    b <- b - a
  koniec
koniec
wypisz "NWD = ", a
```
