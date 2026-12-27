# NSD Diagrams pour Obsidian

**Langues :** [English](../en/README.md) · [Русский](../ru/README.md) · [Deutsch](../de/README.md) · Français · [Español](../es/README.md) · [Nederlands](../nl/README.md) · [Українська](../uk/README.md)

Le plugin dessine des [diagrammes de Nassi-Shneiderman](https://fr.wikipedia.org/wiki/Structogramme) (structogrammes) à partir de blocs de code `nsd`. L'algorithme peut être écrit :

- dans le pseudocode de [Structorizer](https://structorizer.fisch.lu/), en français, anglais, allemand, espagnol, néerlandais, russe ou ukrainien ;
- dans un langage de programmation : Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB ;
- sous forme de fichier Structorizer `.nsd`.

Le plugin fonctionne hors ligne et n'envoie rien sur le réseau.

![Exemple](../examples/img/pseudocode-fra.svg)

## Installation

1. Copiez `main.js`, `manifest.json` et `styles.css` dans le dossier `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. Dans Obsidian, ouvrez **Paramètres → Modules complémentaires**, cliquez sur l'icône de rechargement et activez **NSD Diagrams**.

## Démarrage rapide

````
```nsd
syntax=fra
title="Euclide"
lire a, b
tant que a <> b
  si a > b alors
    a <- a - b
  sinon
    b <- b - a
  fin
fin
écrire "pgcd = ", a
```
````

Les mots-clés anglais fonctionnent toujours : `if … then … else … end`, `while`, `for`, etc. Un bloc dans un langage de programmation commence par la ligne `syntax=` :

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Options d'un bloc

Les options s'écrivent dans les premières lignes du bloc sous la forme `clé=valeur`. Une valeur peut être entre guillemets. Une ligne d'options peut commencer par `//`, `#` ou `%`.

| Option | Effet |
|---|---|
| `syntax=` | La langue du bloc. Par défaut : pseudocode Structorizer en anglais (modifiable dans les paramètres). Toutes les valeurs : voir [Pseudocode dans d'autres langues](#pseudocode-dans-dautres-langues) et [Langages de programmation](#langages-de-programmation). |
| `title=` | Le nom du programme principal. |
| `file=` | Prend le code dans un fichier du coffre : `file="tri.py"`, `file=algo.nsd`. Sans `syntax=`, l'extension du fichier donne le langage. |
| `only=` | N'affiche que ces sous-programmes : `only=main,fib`. |
| `scale=` | Échelle, par exemple `scale=0.8`. |
| `width=` | Largeur minimale en pixels. |
| `fontsize=` | Taille de police en pixels. |
| `arrows=false` | Affiche `<-`, `:=` et `=` tels quels, et non `←`. |
| `layout=column` | Place les sous-programmes les uns sous les autres (par défaut : côte à côte). |

## Pseudocode (syntaxe de Structorizer)

Une ligne correspond à un élément. Un bloc se termine par la ligne `fin` (ou `end`, `endif`, `next`, etc.). La casse des mots-clés n'a pas d'importance. Les textes des éléments sont les mêmes que dans Structorizer.

| Élément | Français (`syntax=fra`) | Anglais |
|---|---|---|
| En-tête (facultatif) | `programme Nom`, `sous-programme nom(a, b)`, `incluable Nom` | `program`, `sub`, `includable` |
| Instruction | `x <- 5`, `lire x`, `écrire x` | `x <- 5`, `INPUT x`, `OUTPUT x` |
| IF | `si C alors` … `sinon si C alors` … `sinon` … `fin` | `if … then … elif … else … end` |
| CASE | `sélection E` / `cas 1, 2` / `défaut` / `fin` | `case` / `when` / `default` / `end` |
| FOR | `pour i <- 1 à 10, pas = 2` … `fin` | `for i <- 1 to 10 by 2` |
| FOR-IN | `pour tout x en L` … `fin` | `foreach x in L` |
| WHILE | `tant que C` … `fin` | `while` |
| REPEAT | `répéter` … `jusqu'à C` | `repeat` … `until` |
| Boucle infinie | `boucle` … `fin` | `loop` |
| CALL | `appeler proc(a)` | `call` |
| Saut | `sortir`, `retourner x`, `exit 1`, `lancer "msg"` | `leave`, `return`, `exit`, `throw` |
| PARALLEL | `parallèle` / `fil` / `fin` | `parallel` / `thread` / `end` |
| TRY | `essayer` … `attraper e` … `finalement` … `fin` | `try` … `catch` … `finally` … `end` |

De plus :
- **plusieurs lignes dans une boîte :** la ligne se termine par `\` ;
- **info-bulle :** une ligne `// texte` avant l'élément ;
- **couleur :** `{#ffcc00}` à la fin de la ligne ;
- **plusieurs diagrammes dans un bloc :** chaque en-tête commence un nouveau diagramme.

Les mots `pour`, `à`, `, pas =`, `pour tout`, `en`, `tant que`, `jusqu'à`, `lire`, `écrire`, `sortir`, `retourner`, `lancer` sont les mots par défaut de Structorizer en français. Les mots de bloc (`si … alors … fin`, `sélection`, `répéter`, etc.) appartiennent à ce plugin.

Exemples complets : [français](../examples/pseudocode-fra.md), [anglais](../examples/structorizer.md).

## Pseudocode dans d'autres langues

| Langue | `syntax=` | Exemple |
|---|---|---|
| English | (par défaut), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Tous les mots-clés côte à côte : [keywords.md](../keywords.md). Les étiquettes du IF (V/F) et du TRY sont aussi traduites.

## Votre propre langue : profils

On peut ajouter n'importe quelle langue sans modifier le plugin. Créez dans le coffre une note `template-<code>.md` dans le dossier `nsd-languages/` (le dossier se change dans les paramètres). Les mots-clés vont dans son en-tête YAML :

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

Ensuite `syntax=pol` (et `syntax=pl`) utilise ces mots. Pour les clés absentes, les mots anglais restent valables. Toutes les langues du plugin sauf l'anglais sont aussi de tels profils (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`) ; ils sont inclus dans le plugin. Un fichier du dossier avec le même code (`template-fra.md`) remplace le profil du plugin. Le plugin relit un profil quand il est enregistré.

- Dans les paramètres, **Copy** place les profils du plugin (`template-deu.md`, `template-fra.md`, … et `template-eng.md`) dans le dossier. Ce n'est utile que pour changer leurs mots.
- Toutes les clés et un exemple complet : [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- Les paramètres montrent les profils chargés et leurs erreurs.

## Langages de programmation

| Langage | `syntax=` | Extensions | Exemple |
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

Le code devient des éléments comme lors de l'import de code dans Structorizer :

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` deviennent les éléments correspondants ;
- les boucles de comptage simples (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) deviennent `for i ← a to b`, les boucles sur une collection deviennent FOR-IN ;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` deviennent des boucles infinies ;
- la sortie (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) devient `OUTPUT …`, l'entrée (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) devient `INPUT …` ;
- `break` devient `leave` ; `return`, `throw`/`raise`, `exit()` deviennent des sauts ;
- l'appel d'une fonction définie dans le même bloc est dessiné comme CALL ;
- chaque fonction ou méthode est un diagramme à part ; `main` et le code de premier niveau forment le programme principal.

Un fragment sans fonction (par exemple `x = 0; while (x < 10) x++;`) est aussi dessiné.

### PARALLEL dans les langages de programmation

Ces langages n'ont pas d'élément PARALLEL ; le plugin accepte donc un pseudocode dans le style du langage :

| Langage | Forme |
|---|---|
| Python | `parallel:` avec des blocs `thread:` indentés |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Fichiers Structorizer

Collez le XML d'un fichier `.nsd` dans le bloc ou écrivez `file="diagramme.nsd"`. Les couleurs, les commentaires (en info-bulles) et les éléments désactivés sont conservés. Exemple : [nsd-file.md](../examples/nsd-file.md).

## Copier un diagramme

Clic droit sur un diagramme : **Copy diagram as SVG** ou **Copy diagram as PNG**.

## Paramètres

- syntaxe par défaut ;
- taille de police ;
- afficher les affectations avec `←`.

## Limites

- Le plugin dessine les diagrammes mais ne les exécute pas (Structorizer le peut).
- Les analyseurs comprennent les constructions courantes de chaque langage, pas la grammaire complète. Un code inhabituel donne un message d'erreur avec un numéro de ligne ou un diagramme simplifié.
- La largeur du texte est mesurée avec la police du thème Obsidian. Dans un SVG exporté, la police peut être un peu différente.
