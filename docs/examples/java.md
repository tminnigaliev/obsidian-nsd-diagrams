# Java

Methods inside classes, Scanner → INPUT, System.out → OUTPUT, arrow switch (case 1 ->).

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Java
import java.util.Scanner;
public class Main {
    static int gcd(int a, int b) {
        while (b != 0) { int t = b; b = a % b; a = t; }
        return a;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int x : new int[]{1, 2, 3}) System.out.println(x);
        String r = switch (n) { case 1 -> "one"; default -> "many"; };
        switch (n) {
            case 1 -> System.out.println("one");
            case 2, 3 -> { System.out.println("few"); }
            default -> System.out.println("many");
        }
        System.out.println(gcd(n, 12));
    }
}
```

Result:

![Java 1](img/java-1.svg)
![Java 2](img/java-2.svg)
