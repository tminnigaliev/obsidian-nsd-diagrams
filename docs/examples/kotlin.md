# Kotlin

fun (also = expression), ranges (1..n, until, downTo, step), when → CASE, readLine/println.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Kotlin
fun square(x: Int) = x * x
fun main() {
    val n = readLine()!!.toInt()
    for (i in 1..n) println(square(i))
    for (i in 10 downTo 0 step 2) println(i)
    for (i in 0 until n) { println(i) }
    when (n) {
        1, 2 -> println("small")
        in 3..9 -> println("medium")
        else -> { println("big") }
    }
    do {
        println("once")
    } while (false)
}
```

Result:

![Kotlin 1](img/kotlin-1.svg)
![Kotlin 2](img/kotlin-2.svg)
