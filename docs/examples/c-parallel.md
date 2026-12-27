# C: PARALLEL pseudocode

parallel { thread { … } thread { … } } (not real C).

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=C
int main() {
    int a, b;
    parallel {
        thread { a = f(1); printf("%d", a); }
        thread { b = g(2); }
    }
    return a + b;
}
```

Result:

![C: PARALLEL pseudocode 1](img/c-parallel.svg)
