# NSD Diagrams для Obsidian

**Языки:** [English](../en/README.md) · Русский · [Deutsch](../de/README.md) · [Français](../fr/README.md) · [Español](../es/README.md) · [Nederlands](../nl/README.md) · [Українська](../uk/README.md)

Плагин рисует [диаграммы Насси–Шнейдермана](https://ru.wikipedia.org/wiki/Диаграмма_Насси_—_Шнейдермана) (структограммы) из блоков кода `nsd`. Алгоритм можно записать:

- на псевдокоде [Структорайзера](https://structorizer.fisch.lu/): по-английски, по-немецки, по-французски, по-испански, по-нидерландски, по-русски или по-украински;
- на языке программирования: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- файлом Структорайзера `.nsd`.

Плагин работает без сети и ничего никуда не отправляет.

![Пример](../examples/img/pseudocode-rus.svg)

## Установка

1. Скопируйте `main.js`, `manifest.json` и `styles.css` в папку `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. В Obsidian откройте **Настройки → Сторонние плагины**, нажмите значок обновления и включите **NSD Diagrams**.

## Быстрый старт

````
```nsd
syntax=rus
title="Алгоритм Евклида"
вводить a, b
пока a <> b
  если a > b то
    a <- a - b
  иначе
    b <- b - a
  конец
конец
записать "НОД = ", a
```
````

Английские ключевые слова работают всегда: `if … then … else … end`, `while`, `for` и т. д. Блок на языке программирования начинается со строки `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Параметры блока

Параметры пишутся в первых строках блока в виде `ключ=значение`. Значение можно взять в кавычки. Строку с параметрами можно начать с `//`, `#` или `%`.

| Параметр | Что делает |
|---|---|
| `syntax=` | Язык блока. По умолчанию — псевдокод Структорайзера на английском, это можно поменять в настройках. Все значения — в разделах [Псевдокод на других языках](#псевдокод-на-других-языках) и [Языки программирования](#языки-программирования). |
| `title=` | Имя главной программы. |
| `file=` | Взять код из файла vault: `file="sort.py"`, `file=algo.nsd`. Без `syntax=` язык определяется по расширению файла. |
| `only=` | Показать только эти подпрограммы: `only=main,fib`. |
| `scale=` | Масштаб, например `scale=0.8`. |
| `width=` | Минимальная ширина в пикселях. |
| `fontsize=` | Размер шрифта в пикселях. |
| `arrows=false` | Показывать `<-`, `:=` и `=` как написано, а не стрелкой `←`. |
| `layout=column` | Ставить подпрограммы одну под другой (по умолчанию — в ряд). |

## Псевдокод (синтаксис Структорайзера)

Одна строка — один элемент. Блок закрывается строкой `end` (по-русски `конец` или `все`; также `endif`, `end while`, `next` и т. п.). Регистр ключевых слов не важен. Тексты элементов те же, что в Структорайзере.

| Элемент | Английская запись | Русская запись (`syntax=rus`) |
|---|---|---|
| Заголовок (необязателен) | `program Имя`, `sub имя(a, b)`, `includable Имя` | `программа Имя`, `подпрограмма имя(a, b)`, `подключаемая Имя` |
| Инструкция | `x <- 5`, `INPUT x`, `OUTPUT x` | `x <- 5`, `вводить x`, `записать x` |
| IF | `if C then` … `elif C then` … `else` … `end` | `если C то` … `иначе если C то` … `иначе` … `конец` |
| CASE | `case E` / `when 1, 2` / `default` / `end` | `выбор E` / `при 1, 2` / `иначе` / `конец` |
| FOR | `for i <- 1 to 10 by 2` … `end` | `для i <- 1 до 10 шаг 2` … `конец` |
| FOR-IN | `foreach x in L` … `end` | `для всех x из L` … `конец` |
| WHILE | `while C` … `end` | `пока C` … `конец` |
| REPEAT | `repeat` … `until C` | `повторять` … `до C` |
| Бесконечный цикл | `loop` … `end` | `всегда` … `конец` |
| CALL | `call proc(a)` | `вызов proc(a)` |
| Выход | `leave`, `return x`, `exit 1`, `throw "msg"` | `выход`, `вернуть x`, `прервать 1`, `бросить "msg"` |
| PARALLEL | `parallel` / `thread` / `end` | `параллельно` / `поток` / `конец` |
| TRY | `try` … `catch e` … `finally` … `end` | `попытка` … `перехват e` … `наконец` … `конец` |

Ещё:
- **несколько строк в одном блоке:** строка кончается на `\`;
- **всплывающая подсказка:** строка `// текст` перед элементом;
- **цвет:** `{#ffcc00}` в конце строки элемента;
- **несколько диаграмм в одном блоке:** каждый заголовок начинает новую диаграмму.

Слова `для`, `до`, `шаг`, `для всех`, `из`, `пока`, `вводить`, `записать`, `выход`, `вернуть`, `прервать`, `бросить` взяты из русских настроек Структорайзера. Слова для блоков (`если … то … конец`, `выбор`, `повторять` и др.) придуманы для этого плагина.

Полные примеры: [английский](../examples/structorizer.md), [русский](../examples/pseudocode-rus.md).

## Псевдокод на других языках

| Язык | `syntax=` | Пример |
|---|---|---|
| English | (по умолчанию), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Все ключевые слова рядом: [keywords.md](../keywords.md). Метки IF (да/нет) и подписи TRY тоже переведены.

## Свой язык: профили

Любой язык можно добавить без изменения плагина. Создайте в vault заметку `template-<код>.md` в папке `nsd-languages/` (папку можно поменять в настройках). Ключевые слова запишите в её YAML-заголовок:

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

После этого `syntax=pol` (и `syntax=pl`) работает с этими словами. Для ключей, которых нет в файле, остаются английские слова. Все языки плагина, кроме английского, тоже такие профили (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`), они идут внутри плагина. Файл в папке с тем же кодом (`template-rus.md`) заменяет профиль плагина. Плагин перечитывает профиль, когда файл сохраняется.

- Кнопка **Copy** в настройках кладёт профили плагина (`template-deu.md`, `template-rus.md`, … и `template-eng.md`) в папку. Это нужно, только чтобы поменять их слова.
- Все ключи и полный пример: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- В настройках видно, какие профили загружены и какие в них ошибки.

## Языки программирования

| Язык | `syntax=` | Расширения файлов | Пример |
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

Код превращается в элементы так же, как при импорте кода в Структорайзере:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` становятся соответствующими элементами;
- простые счётные циклы (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) становятся `for i ← a to b`, циклы по коллекции — FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` становятся бесконечными циклами;
- вывод (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) становится `OUTPUT …`, ввод (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) — `INPUT …`;
- `break` становится `leave`; `return`, `throw`/`raise`, `exit()` — элементами выхода;
- вызов функции, определённой в том же блоке, рисуется как CALL;
- каждая функция или метод — отдельная диаграмма; `main` и код верхнего уровня образуют главную программу.

Фрагмент без функции (например, `x = 0; while (x < 10) x++;`) тоже рисуется.

### PARALLEL в языках программирования

В этих языках нет элемента PARALLEL, поэтому плагин понимает псевдокод в стиле языка:

| Язык | Запись |
|---|---|
| Python | `parallel:` и вложенные `thread:` с отступами |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Файлы Структорайзера

Вставьте в блок XML файла `.nsd` или укажите `file="diagram.nsd"`. Цвета, комментарии (как подсказки) и выключенные элементы сохраняются. Пример: [nsd-file.md](../examples/nsd-file.md).

## Копирование диаграммы

Правая кнопка мыши на диаграмме: **Copy diagram as SVG** или **Copy diagram as PNG**.

## Настройки

- синтаксис по умолчанию;
- размер шрифта;
- показывать присваивание стрелкой `←`.

## Ограничения

- Плагин рисует диаграммы, но не выполняет их (Структорайзер это умеет).
- Парсеры понимают распространённые конструкции каждого языка, а не всю грамматику. На необычном коде будет сообщение об ошибке с номером строки или упрощённая диаграмма.
- Ширина текста измеряется шрифтом темы Obsidian. В экспортированном SVG шрифт может немного отличаться.
