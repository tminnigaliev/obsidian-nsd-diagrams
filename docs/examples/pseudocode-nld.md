# Pseudocode: Nederlands (syntax=nld)

Structorizer keywords of the Dutch locale: INVOER, UITVOER, voor … tot … stap, voorelke … in, zolang, totdat.

Source (in Obsidian this block is drawn as the diagram):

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

Result:

![Pseudocode: Nederlands (syntax=nld) 1](img/pseudocode-nld.svg)
