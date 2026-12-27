# Structorizer pseudocode: a short example

Euclid’s algorithm with a title option.

Source (in Obsidian this block is drawn as the diagram):

```nsd
title="Euclid"
INPUT a, b
while a <> b
  if a > b then
    a <- a - b
  else
    b := b - a
  end
end
OUTPUT "gcd = ", a
```

Result:

![Structorizer pseudocode: a short example 1](img/structorizer-short.svg)
