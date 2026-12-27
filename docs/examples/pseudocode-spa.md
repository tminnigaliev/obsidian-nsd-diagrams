# Pseudocode: Español (syntax=spa)

Structorizer keywords of the Spanish locale: LEER, ESCRIBIR, para … hasta … paso, para cada … de, mientras, hasta que.

Source (in Obsidian this block is drawn as the diagram):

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

Result:

![Pseudocode: Español (syntax=spa) 1](img/pseudocode-spa.svg)
