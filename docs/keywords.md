# Pseudocode keywords

Generated from `src/keywords.js` (English) and the profiles `profiles/template-*.md` (all other languages). Words of the columns `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, jumps and input/output are the locale defaults of Structorizer (Ukrainian: chosen for this plugin, Structorizer has no Ukrainian locale). Block words (`if … end`, `repeat`, `loop`, …) are this plugin’s own. **English words work in every language.** Keywords are case-insensitive.

| Element | English `eng` | Deutsch `deu` | Français `fra` | Español `spa` | Nederlands `nld` | Русский `rus` | Українська `ukr` |
|---|---|---|---|---|---|---|---|
| Header: program | `program`, `main` | `programm`, `hauptprogramm` | `programme`, `algorithme` | `programa`, `algoritmo` | `programma` | `программа`, `алг` | `програма`, `алг` |
| Header: subroutine | `sub`, `subroutine`, `function`, `procedure` | `unterprogramm`, `funktion`, `prozedur` | `sous-programme`, `fonction`, `procédure` | `subprograma`, `función`, `funcion`, `procedimiento` | `subprogramma`, `functie`, `procedure` | `подпрограмма`, `функция`, `процедура` | `підпрограма`, `функція`, `процедура` |
| Header: includable | `includable`, `include` | `einbindbar`, `bibliothek` | `incluable`, `bibliothèque` | `incluible`, `biblioteca` | `invoegbaar`, `bibliotheek` | `подключаемая`, `библиотека` | `підключувана`, `бібліотека` |
| IF | `if` | `wenn`, `falls` | `si` | `si` | `als` | `если` | `якщо` |
| … then (optional) | `then` | `dann` | `alors` | `entonces` | `dan` | `то` | `то` |
| ELSE IF | `elif`, `elsif`, `elseif`, `else if` | `sonst wenn`, `sonstwenn`, `sonst falls` | `sinon si` | `sino si`, `si no si` | `anders als` | `иначе если` | `інакше якщо` |
| ELSE | `else` | `sonst` | `sinon` | `sino`, `si no` | `anders` | `иначе` | `інакше` |
| end of a block | `end`, `endif`, `endcase`, `endfor`, `endforeach`, `endwhile`, `endloop`, `endswitch`, `endtry`, `endparallel`, `fi`, `esac`, `done`, `wend`, `next` | `ende` | `fin`, `fsi`, `fpour`, `ftq` | `fin`, `finsi`, `finpara`, `finmientras`, `finsegun` | `einde` | `конец`, `все`, `всё`, `кц`, `кон` | `кінець`, `все`, `кц` |
| CASE | `case`, `switch`, `select case`, `select` | `auswahl`, `fallunterscheidung` | `sélection`, `selon` | `selección`, `seleccion`, `según`, `segun` | `in-geval`, `keuze` | `выбор`, `случай` | `вибір` |
| CASE branch | `when`, `of` | `fall`, `bei` | `cas` | `caso` | `geval`, `bij` | `при` | `при` |
| CASE default branch | `default`, `otherwise`, `else` | `sonst`, `andernfalls` | `défaut`, `autrement`, `sinon` | `defecto`, `de otro modo`, `otro`, `sino` | `anderszins`, `anders` | `иначе`, `прочие` | `інакше`, `решта` |
| FOR (counting) | `for` | `für` | `pour` | `para` | `voor` | `для` | `для` |
| … to | `to` | `bis` | `à`, `jusqu'à` | `hasta` | `tot` | `до` | `до` |
| … step | `by`, `step` | `schritt` | `pas` | `paso`, `con paso` | `stap` | `шаг` | `крок` |
| FOR-IN | `foreach`, `for each` | `für alle`, `für jedes`, `für jede`, `für jeden` | `pour tout`, `pour chaque` | `para cada` | `voorelke`, `voor elke`, `voor alle` | `для всех`, `для каждого`, `для каждой` | `для всіх`, `для кожного`, `для кожної` |
| … in | `in` | `in`, `aus` | `en`, `dans`, `de` | `de`, `en` | `in`, `uit` | `из`, `в` | `з`, `в` |
| WHILE | `while` | `solange` | `tant que` | `mientras` | `zolang` | `пока` | `поки`, `доки` |
| REPEAT (opening line) | `repeat` | `wiederhole` | `répéter`, `repeter` | `repetir` | `herhaal` | `повторять`, `повторить` | `повторювати`, `повторити` |
| REPEAT (closing line: until) | `until` | `bis` | `jusqu'à`, `jusqu’à`, `jusqua` | `hasta que` | `totdat` | `до` | `до`, `доки не` |
| endless loop | `loop`, `forever`, `endless`, `do forever` | `endlos`, `immer`, `schleife` | `boucle`, `toujours` | `siempre`, `bucle` | `altijd`, `lus` | `всегда`, `цикл` | `завжди`, `цикл` |
| CALL | `call` | `aufruf`, `rufe` | `appeler`, `appel` | `llamar` | `roep`, `aanroep` | `вызов`, `вызвать` | `виклик`, `викликати` |
| jumps (leave, return, exit, throw) | `leave`, `return`, `exit`, `throw`, `break`, `continue`, `raise`, `goto` | `verlasse`, `zurück`, `beende`, `eskaliere` | `sortir`, `retourner`, `lancer` | `salir`, `retornar`, `abortar`, `lanzar` | `verlaten`, `teruggeven` | `выход`, `выйти`, `вернуть`, `прервать`, `бросить` | `вийти`, `повернути`, `перервати`, `кинути` |
| PARALLEL | `parallel` | `parallel`, `gleichzeitig` | `parallèle`, `parallele` | `paralelo` | `parallel` | `параллельно` | `паралельно` |
| PARALLEL branch | `thread` | `zweig`, `faden` | `fil`, `tâche` | `hilo` | `draad` | `поток`, `ветка` | `потік`, `гілка` |
| TRY | `try` | `versuche` | `essayer` | `intentar` | `probeer` | `попытка` | `спроба` |
| … catch | `catch`, `except` | `fange`, `fehler` | `attraper`, `intercepter` | `capturar` | `vang` | `перехват`, `ошибка` | `перехоплення`, `помилка` |
| … finally | `finally` | `schließlich`, `abschließend` | `finalement`, `enfin` | `finalmente` | `tenslotte`, `ten slotte` | `наконец` | `нарешті` |
| input / output (shown as written) | `INPUT` / `OUTPUT` | `Eingabe` / `Ausgabe` | `lire` / `écrire` | `LEER` / `ESCRIBIR` | `INVOER` / `UITVOER` | `вводить` / `записать` | `ввести` / `вивести` |
| IF labels (true / false) | T / F | W / F | V / F | V / F | W / O | да / нет | так / ні |

Accepted values of `syntax=`:

- English: `eng`, `en`, `english`, `structorizer`, `nsd`, `pseudo`, `pseudocode`, `default`
- Deutsch: `deu`, `de`, `ger`, `german`, `deutsch`
- Français: `fra`, `fr`, `fre`, `french`, `français`, `francais`
- Español: `spa`, `es`, `spanish`, `español`, `espanol`
- Nederlands: `nld`, `nl`, `dut`, `dutch`, `nederlands`
- Русский: `rus`, `ru`, `russian`, `русский`
- Українська: `ukr`, `uk`, `ua`, `ukrainian`, `українська`
