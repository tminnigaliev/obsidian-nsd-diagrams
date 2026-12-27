# Pseudocode: Français (syntax=fra)

Structorizer keywords of the French locale: lire, écrire, pour … à … , pas =, pour tout … en, tant que, jusqu’à.

Source (in Obsidian this block is drawn as the diagram):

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

Result:

![Pseudocode: Français (syntax=fra) 1](img/pseudocode-fra.svg)
