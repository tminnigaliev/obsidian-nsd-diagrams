# Octave: PARALLEL pseudocode

parallel / thread / end (not real Octave).

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Octave
parallel
  thread
    a = f(1);
    disp(a);
  thread
    b = g(2);
end
s = a + b;
```

Result:

![Octave: PARALLEL pseudocode 1](img/octave-parallel.svg)
