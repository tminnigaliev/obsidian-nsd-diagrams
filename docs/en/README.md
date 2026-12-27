# NSD Diagrams for Obsidian

**Languages:** English · [Русский](../ru/README.md) · [Deutsch](../de/README.md) · [Français](../fr/README.md) · [Español](../es/README.md) · [Nederlands](../nl/README.md) · [Українська](../uk/README.md)

The plugin draws [Nassi–Shneiderman diagrams](https://en.wikipedia.org/wiki/Nassi%E2%80%93Shneiderman_diagram) (structograms) from `nsd` code blocks. You can write the algorithm:

- in the pseudocode of [Structorizer](https://structorizer.fisch.lu/), in English, German, French, Spanish, Dutch, Russian or Ukrainian;
- in a programming language: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- as a Structorizer `.nsd` file.

The plugin works offline. It does not send anything to the network.

![Example](../examples/img/structorizer-short.svg)

## Installation

1. Copy `main.js`, `manifest.json` and `styles.css` to the folder `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. In Obsidian open **Settings → Community plugins**, click the reload icon and turn on **NSD Diagrams**.

## Quick start

````
```nsd
title="Euclid"
INPUT a, b
while a <> b
  if a > b then
    a <- a - b
  else
    b <- b - a
  end
end
OUTPUT "gcd = ", a
```
````

Code in another language needs one line with `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Block options

Options are written in the first lines of the block as `key=value`. A value can be in quotes. A line of options can start with `//`, `#` or `%`.

| Option | What it does |
|---|---|
| `syntax=` | The language of the block. Default: Structorizer pseudocode in English (you can change the default in the settings). All values: see [Pseudocode in other languages](#pseudocode-in-other-languages) and [Programming languages](#programming-languages). |
| `title=` | The name of the main program. |
| `file=` | Takes the code from a vault file: `file="sort.py"`, `file=algo.nsd`. Without `syntax=`, the file extension sets the language. |
| `only=` | Shows only these routines: `only=main,fib`. |
| `scale=` | Scale, for example `scale=0.8`. |
| `width=` | Minimum width in pixels. |
| `fontsize=` | Font size in pixels. |
| `arrows=false` | Shows `<-`, `:=` and `=` as written, not as `←`. |
| `layout=column` | Puts the routines one under another (default: in a row). |

## Pseudocode (Structorizer syntax)

One line is one element. A block ends with the line `end` (also `endif`, `end while`, `next` and so on). Keywords are case-insensitive. The element texts are the same as in Structorizer.

| Element | How to write it |
|---|---|
| Header (optional) | `program Name`, `sub name(a, b)` (rounded corners), `includable Name` (bevelled corners). Each header starts a new diagram. |
| Instruction | `x <- 5`, `y := 2`, `INPUT x`, `OUTPUT "a = ", a` |
| Several lines in one box | end a line with `\` |
| IF | `if COND [then]` … `[elif COND]` … `[else]` … `end` |
| CASE | `case EXPR [of]`, branches `when 1, 3, 5` (or `1:`), `default`, `end`. Without `default` there is no default branch. |
| FOR | `for i <- 1 to 10 [by 2]` … `end` |
| FOR-IN | `foreach x in {1, 2, 3}` … `end` (or `for x in list`) |
| WHILE | `while COND` … `end` |
| REPEAT | `repeat` … `until COND` (or `do` … `while COND`) |
| Endless loop | `loop` … `end` |
| CALL | `call proc(a, b)` |
| Jump | `leave`, `leave 2`, `return x`, `exit 1`, `throw "msg"` (also `break`, `continue`) |
| PARALLEL | `parallel`, each branch starts with `thread`, `end` |
| TRY | `try` … `catch e` … `[finally]` … `end` |
| Tooltip | a line `// text` before an element |
| Colour | `{#ffcc00}` at the end of the element's line |

Full example: [examples/structorizer.md](../examples/structorizer.md).

## Pseudocode in other languages

Structorizer has keyword sets for several languages. The plugin supports them, and English keywords always work too.

| Language | `syntax=` | Example |
|---|---|---|
| English | (default), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

All keywords side by side: [keywords.md](../keywords.md). The IF labels (T/F) and the TRY labels are also translated.

## Your own language: profiles

You can add any language without changing the plugin. Make a note `template-<code>.md` in the folder `nsd-languages/` of the vault (the folder can be changed in the settings). Put the keywords in its YAML front matter:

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

Then `syntax=pol` (and `syntax=pl`) use these words. Keys that are left out keep the English words. All languages of the plugin except English are such profiles too (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`); they come inside the plugin. A file in the folder with the same code (`template-rus.md`) replaces the plugin's profile. The plugin reloads a profile when you save it.

- In the settings, **Copy** puts the plugin's profiles (`template-deu.md`, `template-rus.md`, …, and `template-eng.md`) into the folder. You need it only to change their words.
- All keys and a complete example: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- The settings show which profiles are loaded and the errors in them.

## Programming languages

| Language | `syntax=` | File extensions | Example |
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

The code becomes elements in the same way as in the code import of Structorizer:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` become the matching elements;
- simple counting loops (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) become `for i ← a to b`; loops over a collection become FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` become endless loops;
- output (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) becomes `OUTPUT …`, input (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) becomes `INPUT …`;
- `break` becomes `leave`; `return`, `throw`/`raise`, `exit()` become jumps;
- a call of a function defined in the same block is drawn as CALL;
- each function or method is a separate diagram; `main` and top-level code make the main program.

A fragment without a function (for example `x = 0; while (x < 10) x++;`) is also drawn.

### PARALLEL in programming languages

These languages have no PARALLEL element, so the plugin accepts pseudocode in the language's own style:

| Language | Form |
|---|---|
| Python | `parallel:` with `thread:` blocks (indented) |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Structorizer files

Paste the XML of a `.nsd` file into the block, or use `file="diagram.nsd"`. Colours, comments (as tooltips) and disabled elements are kept. Example: [nsd-file.md](../examples/nsd-file.md).

## Copying a diagram

Right-click a diagram: **Copy diagram as SVG** or **Copy diagram as PNG**.

## Settings

- default syntax;
- font size;
- show assignments as `←`.

## Limitations

- The plugin draws diagrams. It does not run them (Structorizer can).
- The parsers understand the common constructs of each language, not the full grammar. Unusual code can give an error message with a line number or a simplified diagram.
- The width of the text is measured with the font of the Obsidian theme. In an exported SVG the font can be a little different.
