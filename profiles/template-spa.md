---
name: "Español"
codes: ["es", "spanish", "español", "espanol"]
program: ["programa", "algoritmo"]
sub: ["subprograma", "función", "funcion", "procedimiento"]
includable: ["incluible", "biblioteca"]
if: ["si"]
then: ["entonces"]
elif: ["sino si", "si no si"]
else: ["sino", "si no"]
end: ["fin", "finsi", "finpara", "finmientras", "finsegun"]
case: ["selección", "seleccion", "según", "segun"]
of: ["de", "hacer"]
when: ["caso"]
default: ["defecto", "de otro modo", "otro", "sino"]
for: ["para"]
to: ["hasta"]
step: ["paso", "con paso"]
foreach: ["para cada"]
in: ["de", "en"]
while: ["mientras"]
do: ["hacer"]
repeat: ["repetir"]
until: ["hasta que"]
loop: ["siempre", "bucle"]
call: ["llamar"]
jumps: ["salir", "retornar", "abortar", "lanzar"]
parallel: ["paralelo"]
thread: ["hilo"]
try: ["intentar"]
catch: ["capturar"]
finally: ["finalmente"]
input: "LEER"
output: "ESCRIBIR"
label-true: "V"
label-false: "F"
label-try: "intentar"
label-catch: "capturar"
label-finally: "finalmente"
---

# NSD language profile: Español (`syntax=spa`)

This profile comes with the plugin. The words of `for`, `to`, `step`, `foreach`, `in`, `while`, `until`, the jumps and input/output are the defaults of the Structorizer locale for this language. The block words (`if … end`, `case`, `repeat`, `loop`, …) were chosen for this plugin.

To change the words, copy this file into the profiles folder of your vault (default `nsd-languages/`) and edit it there: a file in the vault replaces the one that comes with the plugin. English words are always accepted too. All keys: [docs/profiles](../docs/profiles/README.md).

## Example

```nsd
syntax=spa
programa Promedio
LEER n
si n > 0 entonces
  ESCRIBIR "positivo"
sino
  ESCRIBIR "no positivo"
fin
para i <- 1 hasta n paso 2
  ESCRIBIR i
fin
para cada x de lista
  ESCRIBIR x
fin
mientras n > 0
  n <- n - 1
fin
repetir
  n <- n + 1
hasta que n >= 3
selección n
  caso 1
    ESCRIBIR "uno"
  defecto
    ESCRIBIR "otro"
fin
intentar
  x <- 1 / n
capturar e
  ESCRIBIR e
finalmente
  ESCRIBIR "listo"
fin
```
