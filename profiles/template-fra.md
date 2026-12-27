---
name: "Français"
codes: ["fr", "fre", "french", "français", "francais"]
program: ["programme", "algorithme"]
sub: ["sous-programme", "fonction", "procédure"]
includable: ["incluable", "bibliothèque"]
if: ["si"]
then: ["alors"]
elif: ["sinon si"]
else: ["sinon"]
end: ["fin", "fsi", "fpour", "ftq"]
case: ["sélection", "selon"]
of: ["de", "faire"]
when: ["cas"]
default: ["défaut", "autrement", "sinon"]
for: ["pour"]
to: ["à", "jusqu'à"]
step: ["pas"]
foreach: ["pour tout", "pour chaque"]
in: ["en", "dans", "de"]
while: ["tant que"]
do: ["faire"]
repeat: ["répéter", "repeter"]
until: ["jusqu'à", "jusqu’à", "jusqua"]
loop: ["boucle", "toujours"]
call: ["appeler", "appel"]
jumps: ["sortir", "retourner", "lancer"]
parallel: ["parallèle", "parallele"]
thread: ["fil", "tâche"]
try: ["essayer"]
catch: ["attraper", "intercepter"]
finally: ["finalement", "enfin"]
input: "lire"
output: "écrire"
label-true: "V"
label-false: "F"
label-try: "essayer"
label-catch: "attraper"
label-finally: "finalement"
---

# NSD language profile: Français (`syntax=fra`)

This profile comes with the plugin. The words of `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, the jumps and input/output are the defaults of the Structorizer locale for this language. The block words (`if … end`, `case`, `repeat`, `loop`, …) were chosen for this plugin.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=fra
programme Moyenne
lire n
si n > 0 alors
  écrire "positif"
sinon si n = 0 alors
  écrire "zéro"
sinon
  écrire "négatif"
fin
pour i <- 1 à n, pas = 2
  écrire i
fin
pour tout x en liste
  écrire x
fin
tant que n > 0
  n <- n - 1
fin
répéter
  n <- n + 1
jusqu'à n >= 3
sélection n
  cas 1
    écrire "un"
  défaut
    écrire "autre"
fin
essayer
  x <- 1 / n
attraper e
  écrire e
fin
```
