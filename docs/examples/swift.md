# Swift

func, top-level code → main program, ranges (0..<n, 1...n, stride), guard, repeat-while, do/catch.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Swift
func greet(_ name: String) -> String {
    return "Hello, \(name)"
}
let n = Int(readLine()!)!
for i in 0..<n {
    print(greet("x\(i)"))
}
for i in stride(from: 10, to: 0, by: -2) { print(i) }
guard n > 0 else {
    print("bad")
    exit(1)
}
switch n {
case 1, 2:
    print("small")
default:
    print("big")
}
repeat {
    print("once")
} while false
do {
    try risky()
} catch {
    print("error")
}
```

Result:

![Swift 1](img/swift-1.svg)
![Swift 2](img/swift-2.svg)
