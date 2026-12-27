# JavaScript / TypeScript

Script code → main program, functions and arrow functions → subroutines, for…of → FOR-IN, prompt/console.log; semicolons optional.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=JavaScript
function fact(n) {
  if (n <= 1) return 1
  return n * fact(n - 1)
}
const twice = (x) => x * 2
let n = prompt("n?")
for (let i = 1; i <= n; i++) {
  console.log(i, fact(i))
}
for (const ch of "abc") console.log(ch)
while (true) {
  if (Math.random() > 0.5) break
}
try {
  JSON.parse("{")
} catch (e) {
  console.error(e)
} finally {
  console.log("done")
}
```

Result:

![JavaScript / TypeScript 1](img/javascript-1.svg)
![JavaScript / TypeScript 2](img/javascript-2.svg)
![JavaScript / TypeScript 3](img/javascript-3.svg)
