# C#

Namespaces and classes, Console.ReadLine/WriteLine, foreach, expression-bodied methods (=>).

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=C#
using System;
namespace Demo {
    class Program {
        static int Square(int x) => x * x;
        static void Main(string[] args) {
            var line = Console.ReadLine();
            int n = int.Parse(line);
            foreach (var i in new[] {1, 2, 3}) {
                Console.WriteLine(Square(i));
            }
            if (n > 0) Console.WriteLine("pos"); else Console.WriteLine("neg");
        }
    }
}
```

Result:

![C# 1](img/csharp-1.svg)
![C# 2](img/csharp-2.svg)
