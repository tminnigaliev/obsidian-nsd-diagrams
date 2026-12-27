---
name: "Русский"
codes: ["ru", "russian", "русский"]
program: ["программа", "алг"]
sub: ["подпрограмма", "функция", "процедура"]
includable: ["подключаемая", "библиотека"]
if: ["если"]
then: ["то"]
elif: ["иначе если"]
else: ["иначе"]
end: ["конец", "все", "всё", "кц", "кон"]
case: ["выбор", "случай"]
of: ["из"]
when: ["при"]
default: ["иначе", "прочие"]
for: ["для"]
to: ["до"]
step: ["шаг"]
foreach: ["для всех", "для каждого", "для каждой"]
in: ["из", "в"]
while: ["пока"]
do: ["делать"]
repeat: ["повторять", "повторить"]
until: ["до"]
loop: ["всегда", "цикл"]
call: ["вызов", "вызвать"]
jumps: ["выход", "выйти", "вернуть", "прервать", "бросить"]
parallel: ["параллельно"]
thread: ["поток", "ветка"]
try: ["попытка"]
catch: ["перехват", "ошибка"]
finally: ["наконец"]
input: "вводить"
output: "записать"
label-true: "да"
label-false: "нет"
label-try: "попытка"
label-catch: "перехват"
label-finally: "наконец"
---

# NSD language profile: Русский (`syntax=rus`)

This profile comes with the plugin. The words of `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, the jumps and input/output are the defaults of the Structorizer locale for this language. The block words (`if … end`, `case`, `repeat`, `loop`, …) were chosen for this plugin.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=rus
программа Оценки
вводить баллы
если баллы >= 90 то
  оценка <- 5
иначе если баллы >= 75 то
  оценка <- 4
иначе
  оценка <- 3
конец
для i <- 1 до 10 шаг 2
  записать i
конец
для всех x из список
  записать x
конец
пока баллы > 0
  баллы <- баллы - 10
конец
повторять
  баллы <- баллы + 1
до баллы >= 5
выбор оценка
  при 5
    записать "отлично"
  при 4, 3
    записать "хорошо"
  иначе
    записать "?"
конец
попытка
  x <- 1 / баллы
перехват e
  записать e
наконец
  записать "готово"
конец
параллельно
поток
  a <- 1
поток
  b <- 2
конец
вернуть оценка
```
