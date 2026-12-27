# Pseudocode: Deutsch (syntax=deu)

Structorizer keywords of the German locale: Eingabe, Ausgabe, für … bis … Schritt, für alle … in, solange, bis.

Source (in Obsidian this block is drawn as the diagram):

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

Result:

![Pseudocode: Deutsch (syntax=deu) 1](img/pseudocode-deu.svg)
