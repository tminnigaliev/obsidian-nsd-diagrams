# Pseudocode: Українська (syntax=ukr)

Structorizer has no Ukrainian locale; the plugin uses: ввести, вивести, для … до … крок, для всіх … з, поки, до.

Source (in Obsidian this block is drawn as the diagram):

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

Result:

![Pseudocode: Українська (syntax=ukr) 1](img/pseudocode-ukr.svg)
