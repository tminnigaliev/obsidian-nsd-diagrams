# NSD Diagrams para Obsidian

**Idiomas:** [English](../en/README.md) · [Русский](../ru/README.md) · [Deutsch](../de/README.md) · [Français](../fr/README.md) · Español · [Nederlands](../nl/README.md) · [Українська](../uk/README.md)

El plugin dibuja [diagramas de Nassi-Shneiderman](https://es.wikipedia.org/wiki/Diagrama_Nassi-Shneiderman) (estructogramas) a partir de bloques de código `nsd`. El algoritmo se puede escribir:

- en el pseudocódigo de [Structorizer](https://structorizer.fisch.lu/), en español, inglés, alemán, francés, neerlandés, ruso o ucraniano;
- en un lenguaje de programación: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- como archivo de Structorizer `.nsd`.

El plugin funciona sin conexión y no envía nada a la red.

![Ejemplo](../examples/img/pseudocode-spa.svg)

## Instalación

1. Copie `main.js`, `manifest.json` y `styles.css` en la carpeta `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. En Obsidian abra **Configuración → Complementos de la comunidad**, pulse el icono de recargar y active **NSD Diagrams**.

## Inicio rápido

````
```nsd
syntax=spa
title="Euclides"
LEER a, b
mientras a <> b
  si a > b entonces
    a <- a - b
  sino
    b <- b - a
  fin
fin
ESCRIBIR "mcd = ", a
```
````

Las palabras clave en inglés funcionan siempre: `if … then … else … end`, `while`, `for`, etc. Un bloque en un lenguaje de programación empieza con la línea `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Opciones de un bloque

Las opciones se escriben en las primeras líneas del bloque como `clave=valor`. Un valor puede ir entre comillas. Una línea de opciones puede empezar con `//`, `#` o `%`.

| Opción | Qué hace |
|---|---|
| `syntax=` | El idioma del bloque. Por defecto: pseudocódigo de Structorizer en inglés (se cambia en la configuración). Todos los valores: vea [Pseudocódigo en otros idiomas](#pseudocódigo-en-otros-idiomas) y [Lenguajes de programación](#lenguajes-de-programación). |
| `title=` | El nombre del programa principal. |
| `file=` | Toma el código de un archivo de la bóveda: `file="ordenar.py"`, `file=algo.nsd`. Sin `syntax=`, la extensión del archivo indica el lenguaje. |
| `only=` | Muestra solo estos subprogramas: `only=main,fib`. |
| `scale=` | Escala, por ejemplo `scale=0.8`. |
| `width=` | Ancho mínimo en píxeles. |
| `fontsize=` | Tamaño de letra en píxeles. |
| `arrows=false` | Muestra `<-`, `:=` y `=` tal como están, no como `←`. |
| `layout=column` | Coloca los subprogramas uno debajo de otro (por defecto: en fila). |

## Pseudocódigo (sintaxis de Structorizer)

Una línea es un elemento. Un bloque termina con la línea `fin` (o `end`, `endif`, `next`, etc.). No importa si las palabras clave están en mayúsculas o minúsculas. Los textos de los elementos son los mismos que en Structorizer.

| Elemento | Español (`syntax=spa`) | Inglés |
|---|---|---|
| Cabecera (opcional) | `programa Nombre`, `subprograma nombre(a, b)`, `incluible Nombre` | `program`, `sub`, `includable` |
| Instrucción | `x <- 5`, `LEER x`, `ESCRIBIR x` | `x <- 5`, `INPUT x`, `OUTPUT x` |
| IF | `si C entonces` … `sino si C entonces` … `sino` … `fin` | `if … then … elif … else … end` |
| CASE | `selección E` / `caso 1, 2` / `defecto` / `fin` | `case` / `when` / `default` / `end` |
| FOR | `para i <- 1 hasta 10 paso 2` … `fin` | `for i <- 1 to 10 by 2` |
| FOR-IN | `para cada x de L` … `fin` | `foreach x in L` |
| WHILE | `mientras C` … `fin` | `while` |
| REPEAT | `repetir` … `hasta que C` | `repeat` … `until` |
| Bucle infinito | `siempre` … `fin` | `loop` |
| CALL | `llamar proc(a)` | `call` |
| Salto | `salir`, `retornar x`, `abortar 1`, `lanzar "msg"` | `leave`, `return`, `exit`, `throw` |
| PARALLEL | `paralelo` / `hilo` / `fin` | `parallel` / `thread` / `end` |
| TRY | `intentar` … `capturar e` … `finalmente` … `fin` | `try` … `catch` … `finally` … `end` |

Además:
- **varias líneas en una caja:** la línea termina con `\`;
- **información emergente:** una línea `// texto` antes del elemento;
- **color:** `{#ffcc00}` al final de la línea;
- **varios diagramas en un bloque:** cada cabecera empieza un diagrama nuevo.

Las palabras `para`, `hasta`, `paso`, `para cada`, `de`, `mientras`, `hasta que`, `LEER`, `ESCRIBIR`, `salir`, `retornar`, `abortar`, `lanzar` son las palabras por defecto de Structorizer en español. Las palabras de bloque (`si … entonces … fin`, `selección`, `repetir`, etc.) son de este plugin.

Ejemplos completos: [español](../examples/pseudocode-spa.md), [inglés](../examples/structorizer.md).

## Pseudocódigo en otros idiomas

| Idioma | `syntax=` | Ejemplo |
|---|---|---|
| English | (por defecto), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Todas las palabras clave lado a lado: [keywords.md](../keywords.md). Las etiquetas del IF (V/F) y del TRY también están traducidas.

## Su propio idioma: perfiles

Se puede añadir cualquier idioma sin cambiar el plugin. Cree en la bóveda una nota `template-<código>.md` en la carpeta `nsd-languages/` (la carpeta se cambia en la configuración). Las palabras clave van en su cabecera YAML:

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

Después `syntax=pol` (y `syntax=pl`) usa estas palabras. Para las claves que faltan valen las palabras en inglés. Todos los idiomas del plugin salvo el inglés también son perfiles así (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`); vienen dentro del plugin. Un archivo de la carpeta con el mismo código (`template-spa.md`) reemplaza el perfil del plugin. El plugin vuelve a leer un perfil al guardarlo.

- En la configuración, **Copy** pone los perfiles del plugin (`template-deu.md`, `template-spa.md`, … y `template-eng.md`) en la carpeta. Solo hace falta para cambiar sus palabras.
- Todas las claves y un ejemplo completo: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- La configuración muestra los perfiles cargados y sus errores.

## Lenguajes de programación

| Lenguaje | `syntax=` | Extensiones | Ejemplo |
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

El código se convierte en elementos igual que en la importación de código de Structorizer:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` se convierten en los elementos correspondientes;
- los bucles de conteo simples (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) se convierten en `for i ← a to b`, los bucles sobre una colección en FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` se convierten en bucles infinitos;
- la salida (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) se convierte en `OUTPUT …`, la entrada (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) en `INPUT …`;
- `break` se convierte en `leave`; `return`, `throw`/`raise`, `exit()` en saltos;
- la llamada a una función definida en el mismo bloque se dibuja como CALL;
- cada función o método es un diagrama aparte; `main` y el código de nivel superior forman el programa principal.

También se dibuja un fragmento sin función (por ejemplo `x = 0; while (x < 10) x++;`).

### PARALLEL en lenguajes de programación

Estos lenguajes no tienen elemento PARALLEL, así que el plugin acepta pseudocódigo con el estilo del lenguaje:

| Lenguaje | Forma |
|---|---|
| Python | `parallel:` con bloques `thread:` sangrados |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Archivos de Structorizer

Pegue el XML de un archivo `.nsd` en el bloque o escriba `file="diagrama.nsd"`. Se conservan los colores, los comentarios (como información emergente) y los elementos desactivados. Ejemplo: [nsd-file.md](../examples/nsd-file.md).

## Copiar un diagrama

Clic derecho sobre un diagrama: **Copy diagram as SVG** o **Copy diagram as PNG**.

## Configuración

- sintaxis por defecto;
- tamaño de letra;
- mostrar las asignaciones con `←`.

## Limitaciones

- El plugin dibuja los diagramas pero no los ejecuta (Structorizer sí puede).
- Los analizadores entienden las construcciones habituales de cada lenguaje, no la gramática completa. Un código poco habitual da un mensaje de error con el número de línea o un diagrama simplificado.
- El ancho del texto se mide con la letra del tema de Obsidian. En un SVG exportado la letra puede ser un poco distinta.
