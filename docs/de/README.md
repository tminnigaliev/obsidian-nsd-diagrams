# NSD Diagrams für Obsidian

**Sprachen:** [English](../en/README.md) · [Русский](../ru/README.md) · Deutsch · [Français](../fr/README.md) · [Español](../es/README.md) · [Nederlands](../nl/README.md) · [Українська](../uk/README.md)

Das Plugin zeichnet [Nassi-Shneiderman-Diagramme](https://de.wikipedia.org/wiki/Nassi-Shneiderman-Diagramm) (Struktogramme) aus `nsd`-Codeblöcken. Den Algorithmus kann man schreiben:

- im Pseudocode des [Structorizers](https://structorizer.fisch.lu/): auf Deutsch, Englisch, Französisch, Spanisch, Niederländisch, Russisch oder Ukrainisch;
- in einer Programmiersprache: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- als Structorizer-Datei `.nsd`.

Das Plugin arbeitet offline und sendet nichts ins Netz.

![Beispiel](../examples/img/pseudocode-deu.svg)

## Installation

1. Kopieren Sie `main.js`, `manifest.json` und `styles.css` in den Ordner `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. Öffnen Sie in Obsidian **Einstellungen → Community-Plugins**, klicken Sie auf das Neu-laden-Symbol und schalten Sie **NSD Diagrams** ein.

## Schnellstart

````
```nsd
syntax=deu
title="Euklid"
Eingabe a, b
solange a <> b
  wenn a > b dann
    a <- a - b
  sonst
    b <- b - a
  ende
ende
Ausgabe "ggT = ", a
```
````

Englische Schlüsselwörter funktionieren immer: `if … then … else … end`, `while`, `for` usw. Ein Block in einer Programmiersprache beginnt mit der Zeile `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Optionen eines Blocks

Optionen stehen in den ersten Zeilen des Blocks als `Schlüssel=Wert`. Ein Wert kann in Anführungszeichen stehen. Eine Optionszeile kann mit `//`, `#` oder `%` beginnen.

| Option | Wirkung |
|---|---|
| `syntax=` | Die Sprache des Blocks. Standard: Structorizer-Pseudocode auf Englisch (in den Einstellungen änderbar). Alle Werte: siehe [Pseudocode in anderen Sprachen](#pseudocode-in-anderen-sprachen) und [Programmiersprachen](#programmiersprachen). |
| `title=` | Der Name des Hauptprogramms. |
| `file=` | Nimmt den Code aus einer Datei des Vaults: `file="sort.py"`, `file=algo.nsd`. Ohne `syntax=` bestimmt die Dateiendung die Sprache. |
| `only=` | Zeigt nur diese Unterprogramme: `only=main,fib`. |
| `scale=` | Maßstab, z. B. `scale=0.8`. |
| `width=` | Mindestbreite in Pixeln. |
| `fontsize=` | Schriftgröße in Pixeln. |
| `arrows=false` | Zeigt `<-`, `:=` und `=` wie geschrieben, nicht als `←`. |
| `layout=column` | Stellt die Unterprogramme untereinander (Standard: nebeneinander). |

## Pseudocode (Structorizer-Syntax)

Eine Zeile ist ein Element. Ein Block endet mit der Zeile `ende` (oder `end`, `endif`, `next` usw.). Groß- und Kleinschreibung spielen keine Rolle. Die Texte der Elemente sind dieselben wie im Structorizer.

| Element | Deutsch (`syntax=deu`) | Englisch |
|---|---|---|
| Kopf (optional) | `programm Name`, `unterprogramm name(a, b)`, `einbindbar Name` | `program`, `sub`, `includable` |
| Anweisung | `x <- 5`, `Eingabe x`, `Ausgabe x` | `x <- 5`, `INPUT x`, `OUTPUT x` |
| IF | `wenn B dann` … `sonst wenn B dann` … `sonst` … `ende` | `if … then … elif … else … end` |
| CASE | `auswahl A` / `fall 1, 2` / `sonst` / `ende` | `case` / `when` / `default` / `end` |
| FOR | `für i <- 1 bis 10 Schritt 2` … `ende` | `for i <- 1 to 10 by 2` |
| FOR-IN | `für alle x in L` … `ende` | `foreach x in L` |
| WHILE | `solange B` … `ende` | `while` |
| REPEAT | `wiederhole` … `bis B` | `repeat` … `until` |
| Endlosschleife | `endlos` … `ende` | `loop` |
| CALL | `aufruf proc(a)` | `call` |
| Sprung | `verlasse`, `zurück x`, `beende 1`, `eskaliere "msg"` | `leave`, `return`, `exit`, `throw` |
| PARALLEL | `parallel` / `zweig` / `ende` | `parallel` / `thread` / `end` |
| TRY | `versuche` … `fange e` … `schließlich` … `ende` | `try` … `catch` … `finally` … `end` |

Außerdem:
- **mehrere Zeilen in einem Kasten:** die Zeile endet mit `\`;
- **Tooltip:** eine Zeile `// Text` vor dem Element;
- **Farbe:** `{#ffcc00}` am Ende der Zeile;
- **mehrere Diagramme in einem Block:** jeder Kopf beginnt ein neues Diagramm.

Die Wörter `für`, `bis`, `Schritt`, `für alle`, `in`, `solange`, `bis`, `Eingabe`, `Ausgabe`, `verlasse`, `zurück`, `beende`, `eskaliere` sind die deutschen Standardwörter des Structorizers. Die Blockwörter (`wenn … dann … ende`, `auswahl`, `wiederhole` usw.) gehören zu diesem Plugin.

Vollständige Beispiele: [Deutsch](../examples/pseudocode-deu.md), [Englisch](../examples/structorizer.md).

## Pseudocode in anderen Sprachen

| Sprache | `syntax=` | Beispiel |
|---|---|---|
| English | (Standard), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Alle Schlüsselwörter nebeneinander: [keywords.md](../keywords.md). Die IF-Beschriftungen (W/F) und die TRY-Beschriftungen sind ebenfalls übersetzt.

## Eigene Sprache: Profile

Jede Sprache lässt sich ohne Änderung des Plugins hinzufügen. Legen Sie im Vault eine Notiz `template-<code>.md` im Ordner `nsd-languages/` an (der Ordner lässt sich in den Einstellungen ändern). Die Schlüsselwörter stehen in ihrem YAML-Kopf:

```yaml
---
name: "Polski"
codes: ["pl"]
if: ["jeżeli"]
then: ["to"]
else: ["w przeciwnym razie"]
end: ["koniec"]
while: ["dopóki"]
input: "wczytaj"
output: "wypisz"
---
```

Danach verwendet `syntax=pol` (und `syntax=pl`) diese Wörter. Für fehlende Schlüssel gelten die englischen Wörter. Alle Sprachen des Plugins außer Englisch sind ebenfalls solche Profile (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`); sie stecken im Plugin. Eine Datei im Ordner mit demselben Code (`template-deu.md`) ersetzt das Profil des Plugins. Das Plugin liest ein Profil beim Speichern neu ein.

- In den Einstellungen legt **Copy** die Profile des Plugins (`template-deu.md`, `template-rus.md`, … und `template-eng.md`) in den Ordner. Das braucht man nur, um ihre Wörter zu ändern.
- Alle Schlüssel und ein vollständiges Beispiel: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- Die Einstellungen zeigen die geladenen Profile und ihre Fehler.

## Programmiersprachen

| Sprache | `syntax=` | Dateiendungen | Beispiel |
|---|---|---|---|
| Python | `Python`, `py` | `.py` | [python.md](../examples/python.md) |
| C | `C` | `.c`, `.h` | [c.md](../examples/c.md) |
| C++ | `C++`, `cpp` | `.cpp`, `.cc`, `.hpp` | [cpp.md](../examples/cpp.md) |
| C# | `C#`, `cs` | `.cs` | [csharp.md](../examples/csharp.md) |
| Java | `Java` | `.java` | [java.md](../examples/java.md) |
| JavaScript, TypeScript | `JavaScript`, `js`, `ts` | `.js`, `.mjs`, `.ts` | [javascript.md](../examples/javascript.md) |
| Go | `Go` | `.go` | [go.md](../examples/go.md) |
| Rust | `Rust`, `rs` | `.rs` | [rust.md](../examples/rust.md) |
| Kotlin | `Kotlin`, `kt` | `.kt`, `.kts` | [kotlin.md](../examples/kotlin.md) |
| Swift | `Swift` | `.swift` | [swift.md](../examples/swift.md) |
| Pascal, Delphi | `Pascal`, `Delphi` | `.pas`, `.pp`, `.dpr` | [pascal.md](../examples/pascal.md) |
| BASIC, Visual Basic | `BASIC`, `VB`, `QBasic` | `.bas`, `.vb` | [basic.md](../examples/basic.md) |
| Lua | `Lua` | `.lua` | [lua.md](../examples/lua.md) |
| Ruby | `Ruby`, `rb` | `.rb` | [ruby.md](../examples/ruby.md) |
| Octave, MATLAB | `Octave`, `MATLAB` | `.m` | [octave.md](../examples/octave.md) |

Der Code wird so in Elemente umgewandelt wie beim Code-Import des Structorizers:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` werden zu den passenden Elementen;
- einfache Zählschleifen (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) werden zu `for i ← a to b`, Schleifen über eine Sammlung zu FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` werden zu Endlosschleifen;
- Ausgabe (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) wird zu `OUTPUT …`, Eingabe (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) zu `INPUT …`;
- `break` wird zu `leave`; `return`, `throw`/`raise`, `exit()` werden zu Sprüngen;
- der Aufruf einer Funktion aus demselben Block wird als CALL gezeichnet;
- jede Funktion oder Methode ist ein eigenes Diagramm; `main` und Code auf oberster Ebene bilden das Hauptprogramm.

Auch ein Fragment ohne Funktion (z. B. `x = 0; while (x < 10) x++;`) wird gezeichnet.

### PARALLEL in Programmiersprachen

Diese Sprachen haben kein PARALLEL-Element. Das Plugin versteht deshalb Pseudocode im Stil der Sprache:

| Sprache | Form |
|---|---|
| Python | `parallel:` mit eingerückten `thread:`-Blöcken |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Structorizer-Dateien

Fügen Sie das XML einer `.nsd`-Datei in den Block ein oder schreiben Sie `file="diagramm.nsd"`. Farben, Kommentare (als Tooltips) und deaktivierte Elemente bleiben erhalten. Beispiel: [nsd-file.md](../examples/nsd-file.md).

## Diagramm kopieren

Rechtsklick auf ein Diagramm: **Copy diagram as SVG** oder **Copy diagram as PNG**.

## Einstellungen

- Standard-Syntax;
- Schriftgröße;
- Zuweisungen als `←` anzeigen.

## Grenzen

- Das Plugin zeichnet Diagramme, führt sie aber nicht aus (der Structorizer kann das).
- Die Parser verstehen die üblichen Konstrukte jeder Sprache, nicht die vollständige Grammatik. Ungewöhnlicher Code ergibt eine Fehlermeldung mit Zeilennummer oder ein vereinfachtes Diagramm.
- Die Textbreite wird mit der Schrift des Obsidian-Themes gemessen. In einem exportierten SVG kann die Schrift etwas abweichen.
