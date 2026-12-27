---
name: "Українська"
codes: ["uk", "ua", "ukrainian", "українська"]
program: ["програма", "алг"]
sub: ["підпрограма", "функція", "процедура"]
includable: ["підключувана", "бібліотека"]
if: ["якщо"]
then: ["то"]
elif: ["інакше якщо"]
else: ["інакше"]
end: ["кінець", "все", "кц"]
case: ["вибір"]
of: ["з"]
when: ["при"]
default: ["інакше", "решта"]
for: ["для"]
to: ["до"]
step: ["крок"]
foreach: ["для всіх", "для кожного", "для кожної"]
in: ["з", "в"]
while: ["поки", "доки"]
do: ["робити"]
repeat: ["повторювати", "повторити"]
until: ["до", "доки не"]
loop: ["завжди", "цикл"]
call: ["виклик", "викликати"]
jumps: ["вийти", "повернути", "перервати", "кинути"]
parallel: ["паралельно"]
thread: ["потік", "гілка"]
try: ["спроба"]
catch: ["перехоплення", "помилка"]
finally: ["нарешті"]
input: "ввести"
output: "вивести"
label-true: "так"
label-false: "ні"
label-try: "спроба"
label-catch: "перехоплення"
label-finally: "нарешті"
---

# NSD language profile: Українська (`syntax=ukr`)

This profile comes with the plugin. Structorizer has no Ukrainian locale, so all words were chosen for this plugin, after the Russian set.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=ukr
програма Оцінки
ввести бали
якщо бали >= 90 то
  оцінка <- 5
інакше
  оцінка <- 4
кінець
для i <- 1 до 10 крок 2
  вивести i
кінець
поки бали > 0
  бали <- бали - 10
кінець
повторювати
  бали <- бали + 1
до бали >= 5
вибір оцінка
  при 5
    вивести "відмінно"
  решта
    вивести "?"
кінець
```
