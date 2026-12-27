# Structorizer pseudocode (English)

All element types: instruction, IF, CASE, FOR, FOR-IN, WHILE, REPEAT, endless loop, CALL, jumps, PARALLEL, TRY; several routines in one block; colours and tooltips.

Source (in Obsidian this block is drawn as the diagram):

```nsd
program Demo
// tooltip comment for the first instruction
INPUT n {#ffffa0}
sum <- 0
for i <- 1 to n by 2
  sum <- sum + i
end
foreach x in {1, 2, 3}
  OUTPUT x
end
case n mod 3
  when 0
    OUTPUT "zero"
  when 1, 2
    OUTPUT "one or two"
  default
    OUTPUT "never"
end
repeat
  n <- n - 1
until n <= 0
loop
  call step(n)
  if n > 10 then
    leave
  end
end
parallel
thread
  a <- 1
thread
  b <- 2
thread
  c <- 3
end
try
  x <- 1 / n
catch e
  OUTPUT e
finally
  OUTPUT "done"
end
first line of a box \
second line of the same box
return sum

sub step(k)
k <- k + 1
if k > 5 then
  exit 0
elif k > 3 then
  throw "too big"
else
  OUTPUT k
end
end

includable Consts
PI <- 3.14159
```

Result:

![Structorizer pseudocode (English) 1](img/structorizer-1.svg)
![Structorizer pseudocode (English) 2](img/structorizer-2.svg)
![Structorizer pseudocode (English) 3](img/structorizer-3.svg)
