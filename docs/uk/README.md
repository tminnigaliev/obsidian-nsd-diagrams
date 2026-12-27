# NSD Diagrams для Obsidian

**Мови:** [English](../en/README.md) · [Русский](../ru/README.md) · [Deutsch](../de/README.md) · [Français](../fr/README.md) · [Español](../es/README.md) · [Nederlands](../nl/README.md) · Українська

Плагін малює [діаграми Нассі–Шнейдермана](https://uk.wikipedia.org/wiki/Діаграма_Нассі_—_Шнейдермана) (структурограми) з блоків коду `nsd`. Алгоритм можна записати:

- псевдокодом [Structorizer](https://structorizer.fisch.lu/): українською, англійською, німецькою, французькою, іспанською, нідерландською або російською;
- мовою програмування: Python, C, C++, C#, Java, JavaScript/TypeScript, Go, Rust, Kotlin, Swift, Pascal/Delphi, BASIC, Lua, Ruby, Octave/MATLAB;
- файлом Structorizer `.nsd`.

Плагін працює без мережі й нічого нікуди не надсилає.

![Приклад](../examples/img/pseudocode-ukr.svg)

## Встановлення

1. Скопіюйте `main.js`, `manifest.json` і `styles.css` до теки `<vault>/.obsidian/plugins/nsd-diagrams/`.
2. В Obsidian відкрийте **Налаштування → Сторонні плагіни**, натисніть значок оновлення й увімкніть **NSD Diagrams**.

## Швидкий старт

````
```nsd
syntax=ukr
title="Алгоритм Евкліда"
ввести a, b
поки a <> b
  якщо a > b то
    a <- a - b
  інакше
    b <- b - a
  кінець
кінець
вивести "НСД = ", a
```
````

Англійські ключові слова працюють завжди: `if … then … else … end`, `while`, `for` тощо. Блок мовою програмування починається з рядка `syntax=`:

````
```nsd
syntax=Python
n = int(input())
for i in range(1, n + 1):
    print(i * i)
```
````

## Параметри блоку

Параметри пишуться в перших рядках блоку у вигляді `ключ=значення`. Значення можна взяти в лапки. Рядок параметрів може починатися з `//`, `#` або `%`.

| Параметр | Що робить |
|---|---|
| `syntax=` | Мова блоку. Типово — псевдокод Structorizer англійською, це можна змінити в налаштуваннях. Усі значення — у розділах [Псевдокод іншими мовами](#псевдокод-іншими-мовами) і [Мови програмування](#мови-програмування). |
| `title=` | Назва головної програми. |
| `file=` | Узяти код із файлу vault: `file="sort.py"`, `file=algo.nsd`. Без `syntax=` мову визначає розширення файлу. |
| `only=` | Показати лише ці підпрограми: `only=main,fib`. |
| `scale=` | Масштаб, наприклад `scale=0.8`. |
| `width=` | Мінімальна ширина в пікселях. |
| `fontsize=` | Розмір шрифту в пікселях. |
| `arrows=false` | Показувати `<-`, `:=` і `=` як написано, а не стрілкою `←`. |
| `layout=column` | Ставити підпрограми одну під одною (типово — в ряд). |

## Псевдокод (синтаксис Structorizer)

Один рядок — один елемент. Блок закривається рядком `кінець` (або `все`, `end`, `endif`, `next` тощо). Регістр ключових слів не важливий. Тексти елементів ті самі, що в Structorizer.

| Елемент | Українська (`syntax=ukr`) | Англійська |
|---|---|---|
| Заголовок (необов'язковий) | `програма Назва`, `підпрограма назва(a, b)`, `підключувана Назва` | `program`, `sub`, `includable` |
| Інструкція | `x <- 5`, `ввести x`, `вивести x` | `x <- 5`, `INPUT x`, `OUTPUT x` |
| IF | `якщо C то` … `інакше якщо C то` … `інакше` … `кінець` | `if … then … elif … else … end` |
| CASE | `вибір E` / `при 1, 2` / `решта` / `кінець` | `case` / `when` / `default` / `end` |
| FOR | `для i <- 1 до 10 крок 2` … `кінець` | `for i <- 1 to 10 by 2` |
| FOR-IN | `для всіх x з L` … `кінець` | `foreach x in L` |
| WHILE | `поки C` … `кінець` | `while` |
| REPEAT | `повторювати` … `до C` | `repeat` … `until` |
| Нескінченний цикл | `завжди` … `кінець` | `loop` |
| CALL | `виклик proc(a)` | `call` |
| Вихід | `вийти`, `повернути x`, `перервати 1`, `кинути "msg"` | `leave`, `return`, `exit`, `throw` |
| PARALLEL | `паралельно` / `потік` / `кінець` | `parallel` / `thread` / `end` |
| TRY | `спроба` … `перехоплення e` … `нарешті` … `кінець` | `try` … `catch` … `finally` … `end` |

Також:
- **кілька рядків в одному блоці:** рядок закінчується на `\`;
- **спливна підказка:** рядок `// текст` перед елементом;
- **колір:** `{#ffcc00}` наприкінці рядка;
- **кілька діаграм в одному блоці:** кожен заголовок починає нову діаграму.

У Structorizer немає українських налаштувань, тому всі українські слова дібрано для цього плагіна за зразком російського набору Structorizer.

Повні приклади: [українська](../examples/pseudocode-ukr.md), [англійська](../examples/structorizer.md).

## Псевдокод іншими мовами

| Мова | `syntax=` | Приклад |
|---|---|---|
| English | (типово), `eng`, `en` | [structorizer.md](../examples/structorizer.md) |
| Deutsch | `deu`, `de` | [pseudocode-deu.md](../examples/pseudocode-deu.md) |
| Français | `fra`, `fr` | [pseudocode-fra.md](../examples/pseudocode-fra.md) |
| Español | `spa`, `es` | [pseudocode-spa.md](../examples/pseudocode-spa.md) |
| Nederlands | `nld`, `nl` | [pseudocode-nld.md](../examples/pseudocode-nld.md) |
| Русский | `rus`, `ru` | [pseudocode-rus.md](../examples/pseudocode-rus.md) |
| Українська | `ukr`, `uk` | [pseudocode-ukr.md](../examples/pseudocode-ukr.md) |

Усі ключові слова поруч: [keywords.md](../keywords.md). Мітки IF (так/ні) і підписи TRY теж перекладено.

## Своя мова: профілі

Будь-яку мову можна додати без змін у плагіні. Створіть у vault нотатку `template-<код>.md` у теці `nsd-languages/` (теку можна змінити в налаштуваннях). Ключові слова запишіть у її YAML-заголовок:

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

Після цього `syntax=pol` (і `syntax=pl`) працює з цими словами. Для ключів, яких немає у файлі, лишаються англійські слова. Усі мови плагіна, крім англійської, теж такі профілі (`deu`, `fra`, `spa`, `nld`, `rus`, `ukr`), вони йдуть усередині плагіна. Файл у теці з тим самим кодом (`template-ukr.md`) замінює профіль плагіна. Плагін перечитує профіль, коли файл зберігається.

- Кнопка **Copy** у налаштуваннях кладе профілі плагіна (`template-deu.md`, `template-ukr.md`, … і `template-eng.md`) у теку. Це потрібно, лише щоб змінити їхні слова.
- Усі ключі й повний приклад: [docs/profiles](../profiles/README.md), [template-pol.md](../profiles/template-pol.md).
- У налаштуваннях видно, які профілі завантажено і які в них помилки.

## Мови програмування

| Мова | `syntax=` | Розширення файлів | Приклад |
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

Код перетворюється на елементи так само, як під час імпорту коду в Structorizer:

- `if`/`else`, `while`, `do…while`, `repeat…until`, `switch`/`case`/`match`/`when`, `try`/`catch` стають відповідними елементами;
- прості цикли з лічильником (`for (i = 0; i < n; i++)`, `range(n)`, `0..n`, `1:n`, `FOR I = 1 TO N`) стають `for i ← a to b`, цикли по колекції — FOR-IN;
- `while (true)`, `for (;;)`, `loop`, `DO…LOOP` стають нескінченними циклами;
- виведення (`print`, `printf`, `println!`, `console.log`, `System.out.println`, `Console.WriteLine`, `writeln`, `PRINT`, `puts`, `disp` …) стає `OUTPUT …`, введення (`input()`, `scanf`, `Scanner`, `readLine`, `readln`, `INPUT`, `gets` …) — `INPUT …`;
- `break` стає `leave`; `return`, `throw`/`raise`, `exit()` — елементами виходу;
- виклик функції, визначеної в тому самому блоці, малюється як CALL;
- кожна функція чи метод — окрема діаграма; `main` і код верхнього рівня утворюють головну програму.

Фрагмент без функції (наприклад, `x = 0; while (x < 10) x++;`) теж малюється.

### PARALLEL у мовах програмування

У цих мовах немає елемента PARALLEL, тому плагін розуміє псевдокод у стилі мови:

| Мова | Запис |
|---|---|
| Python | `parallel:` і вкладені `thread:` з відступами |
| C | `parallel { thread { … } thread { … } }` |
| Octave | `parallel`, `thread`, …, `end` |

## Файли Structorizer

Вставте в блок XML файлу `.nsd` або вкажіть `file="diagram.nsd"`. Кольори, коментарі (як підказки) і вимкнені елементи зберігаються. Приклад: [nsd-file.md](../examples/nsd-file.md).

## Копіювання діаграми

Права кнопка миші на діаграмі: **Copy diagram as SVG** або **Copy diagram as PNG**.

## Налаштування

- типовий синтаксис;
- розмір шрифту;
- показувати присвоєння стрілкою `←`.

## Обмеження

- Плагін малює діаграми, але не виконує їх (Structorizer це вміє).
- Парсери розуміють поширені конструкції кожної мови, а не всю граматику. На незвичному коді буде повідомлення про помилку з номером рядка або спрощена діаграма.
- Ширина тексту вимірюється шрифтом теми Obsidian. В експортованому SVG шрифт може трохи відрізнятися.
