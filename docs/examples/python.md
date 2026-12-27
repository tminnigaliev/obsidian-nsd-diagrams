# Python

def → subroutine, top-level code → main program, range() → counting loop, print/input → OUTPUT/INPUT, match → CASE.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax='Python'
def fib(n):
    """Return n-th Fibonacci number."""
    a, b = 0, 1
    for i in range(n):
        a, b = b, a + b
    return a

def classify(x):
    if x < 0:
        return "neg"
    elif x == 0:
        return "zero"
    else:
        return "pos"

n = int(input("n? "))
for k in range(1, n + 1, 2):
    print(k, fib(k))
while True:
    s = input()
    if s == "q": break
try:
    v = 10 / n
except ZeroDivisionError as e:
    print("oops")
finally:
    print("end")
match n:
    case 1 | 2:
        print("small")
    case _:
        print("big")
for ch in "abc":
    print(ch)
```

Result:

![Python 1](img/python-1.svg)
![Python 2](img/python-2.svg)
![Python 3](img/python-3.svg)
