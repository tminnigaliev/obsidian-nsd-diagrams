# Python: PARALLEL pseudocode

parallel: with thread: blocks (not real Python).

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Python
x = 0
parallel:
    thread:
        a = load("a")
        print(a)
    thread:
        b = load("b")
    thread:
        if x > 0: c = 1
print("done")
```

Result:

![Python: PARALLEL pseudocode 1](img/python-parallel.svg)
