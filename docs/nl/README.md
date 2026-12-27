# NSD Diagrams voor Obsidian

**Talen:** [English](../en/README.md) · [Русский](../ru/README.md) · [Deutsch](../de/README.md) · [Français](../fr/README.md) · [Español](../es/README.md) · Nederlands · [Українська](../uk/README.md)

De plug-in tekent [Nassi-Shneiderman-diagrammen](https://nl.wikipedia.org/wiki/Nassi-Shneiderman-diagram) (structogrammen) uit codeblokken `nsd`. Het algoritme kun je schrijven:

- in de pseudocode van [Structorizer](https://structorizer.fisch.lu/), in het Nederlands, Engels, Duits, Frans, Spaans, Russisch of Oekraïens;
- in een programmeertaal: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- als Structorizer-bestand `.nsd`.

De plug-in werkt offline en stuurt niets naar het netwerk.

![Voorbeeld](../examples/img/pseudocode-nld.svg)

## Installatie

1. Kopieer `main.js`, `manifest.json` en `styles.css` naar de map `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. Open in Obsidian **Instellingen → Community-plug-ins**, klik op het herlaad-icoon en zet **NSD Diagrams** aan.

## Snel beginnen

````
```nsd
syntax=nld
title="Euclides"
INVOER a, b
zolang a <> b
  als a > b dan
    a <- a - b
  anders
    b <- b - a
  einde
einde
UITVOER "ggd = ", a
```
````

Engelse sleutelwoorden werken altijd: `if … then … else … end`, `while`, `for` enz. Een blok in een programmeertaal begint met de regel `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Opties van een blok

Opties staan in de eerste regels van het blok als `sleutel=waarde`. Een waarde mag tussen aanhalingstekens staan. Een optieregel mag beginnen met `//`, `#` of `%`.

| Optie | Wat het doet |
|---|---|
| `syntax=` | De taal van het blok. Standaard: Structorizer-pseudocode in het Engels (aan te passen in de instellingen). Alle waarden: zie [Pseudocode in andere talen](#pseudocode-in-andere-talen) en [Programmeertalen](#programmeertalen). |
| `title=` | De naam van het hoofdprogramma. |
| `file=` | Neemt de code uit een bestand in de kluis: `file="sorteer.py"`, `file=algo.nsd`. Zonder `syntax=` bepaalt de bestandsextensie de taal. |
| `only=` | Toont alleen deze subprogramma's: `only=main,fib`. |
| `scale=` | Schaal, bijvoorbeeld `scale=0.8`. |
| `width=` | Minimale breedte in pixels. |
| `fontsize=` | Lettergrootte in pixels. |
| `arrows=false` | Toont `<-`, `:=` en `=` zoals geschreven, niet als `←`. |
| `layout=column` | Zet de subprogramma's onder elkaar (standaard: naast elkaar). |

## Pseudocode (Structorizer-syntaxis)

Eén regel is één element. Een blok eindigt met de regel `einde` (of `end`, `endif`, `next` enz.). Hoofdletters en kleine letters maken niet uit. De teksten van de elementen zijn dezelfde als in Structorizer.

| Element | Nederlands (`syntax=nld`) | Engels |
|---|---|---|
| Kop (optioneel) | `programma Naam`, `subprogramma naam(a, b)`, `invoegbaar Naam` | `program`, `sub`, `includable` |
| Opdracht | `x <- 5`, `INVOER x`, `UITVOER x` | `x <- 5`, `INPUT x`, `OUTPUT x` |
| IF | `als C dan` … `anders als C dan` … `anders` … `einde` | `if … then … elif … else … end` |
| CASE | `in-geval E` / `bij 1, 2` / `anderszins` / `einde` | `case` / `when` / `default` / `end` |
| FOR | `voor i <- 1 tot 10 stap 2` … `einde` | `for i <- 1 to 10 by 2` |
| FOR-IN | `voorelke x in L` … `einde` | `foreach x in L` |
| WHILE | `zolang C` … `einde` | `while` |
| REPEAT | `herhaal` … `totdat C` | `repeat` … `until` |
| Oneindige lus | `altijd` … `einde` | `loop` |
| CALL | `roep proc(a)` | `call` |
| Sprong | `verlaten`, `teruggeven x`, `exit 1`, `throw "msg"` | `leave`, `return`, `exit`, `throw` |
| PARALLEL | `parallel` / `draad` / `einde` | `parallel` / `thread` / `end` |
| TRY | `probeer` … `vang e` … `tenslotte` … `einde` | `try` … `catch` … `finally` … `end` |

Verder:
- **meer regels in één vak:** de regel eindigt op `\`;
- **tooltip:** een regel `// tekst` vóór het element;
- **kleur:** `{#ffcc00}` aan het eind van de regel;
- **meer diagrammen in één blok:** elke kop begint een nieuw diagram.

De woorden `voor`, `tot`, `stap`, `voorelke`, `in`, `zolang`, `totdat`, `INVOER`, `UITVOER`, `verlaten`, `teruggeven` zijn de Nederlandse standaardwoorden van Structorizer. De blokwoorden (`als … dan … einde`, `in-geval`, `herhaal` enz.) horen bij deze plug-in.

Volledige voorbeelden: [Nederlands](../examples/pseudocode-nld.md), [Engels](../examples/structorizer.md).

## Pseudocode in andere talen

| Taal | `syntax=` | Voorbeeld |
|---|---|---|
| English | (standaard), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Alle sleutelwoorden naast elkaar: [keywords.md](../keywords.md). De labels van IF (W/O) en TRY zijn ook vertaald.

## Een eigen taal: profielen

Elke taal kan worden toegevoegd zonder de plug-in te wijzigen. Maak in de kluis een notitie `template-<code>.md` in de map `nsd-languages/` (de map is in de instellingen te wijzigen). De sleutelwoorden staan in de YAML-kop:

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

Daarna gebruikt `syntax=pol` (en `syntax=pl`) deze woorden. Voor ontbrekende sleutels gelden de Engelse woorden. Alle talen van de plug-in behalve Engels zijn ook zulke profielen (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`); ze zitten in de plug-in. Een bestand in de map met dezelfde code (`template-nld.md`) vervangt het profiel van de plug-in. De plug-in leest een profiel opnieuw in bij het opslaan.

- In de instellingen zet **Copy** de profielen van de plug-in (`template-deu.md`, `template-nld.md`, … en `template-eng.md`) in de map. Dat is alleen nodig om hun woorden te veranderen.
- Alle sleutels en een volledig voorbeeld: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- De instellingen tonen de geladen profielen en hun fouten.

## Programmeertalen

| Taal | `syntax=` | Extensies | Voorbeeld |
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

De code wordt omgezet in elementen zoals bij de code-import van Structorizer:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` worden de passende elementen;
- eenvoudige tellussen (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) worden `for i ← a to b`, lussen over een verzameling worden FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` worden oneindige lussen;
- uitvoer (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) wordt `OUTPUT …`, invoer (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) wordt `INPUT …`;
- `break` wordt `leave`; `return`, `throw`/`raise`, `exit()` worden sprongen;
- de aanroep van een functie uit hetzelfde blok wordt als CALL getekend;
- elke functie of methode is een apart diagram; `main` en code op het hoogste niveau vormen het hoofdprogramma.

Ook een fragment zonder functie (bijvoorbeeld `x = 0; while (x < 10) x++;`) wordt getekend.

### PARALLEL in programmeertalen

Deze talen hebben geen PARALLEL-element. Daarom accepteert de plug-in pseudocode in de stijl van de taal:

| Taal | Vorm |
|---|---|
| Python | `parallel:` met ingesprongen `thread:`-blokken |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Structorizer-bestanden

Plak de XML van een `.nsd`-bestand in het blok of schrijf `file="diagram.nsd"`. Kleuren, opmerkingen (als tooltips) en uitgeschakelde elementen blijven behouden. Voorbeeld: [nsd-file.md](../examples/nsd-file.md).

## Een diagram kopiëren

Rechtsklik op een diagram: **Copy diagram as SVG** of **Copy diagram as PNG**.

## Instellingen

- standaardsyntaxis;
- lettergrootte;
- toewijzingen tonen als `←`.

## Beperkingen

- De plug-in tekent diagrammen maar voert ze niet uit (Structorizer kan dat wel).
- De parsers begrijpen de gangbare constructies van elke taal, niet de volledige grammatica. Ongewone code geeft een foutmelding met regelnummer of een vereenvoudigd diagram.
- De tekstbreedte wordt gemeten met het lettertype van het Obsidian-thema. In een geëxporteerde SVG kan het lettertype iets afwijken.
