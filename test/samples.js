module.exports = {
'structorizer-basic': `title="Euclid"
INPUT a, b
while a <> b
  if a > b then
    a <- a - b
  else
    b := b - a
  end
end
OUTPUT "gcd = ", a`,

'structorizer-all': `program Demo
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
first line of a box \\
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
PI <- 3.14159`,

'python': `syntax='Python'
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
    print(ch)`,

'c': `syntax=C
#include <stdio.h>
int sum(int n);  /* prototype */

int sum(int n) {
    int s = 0;
    for (int i = 0; i < n; i++) {
        s += i;
    }
    return s;
}

int main(void) {
    int n;
    scanf("%d", &n);
    if (n > 0 && n < 100) {
        printf("%d\\n", sum(n));
    } else if (n == 0) {
        puts("zero");
    } else {
        return 1;
    }
    do {
        n--;
    } while (n > 0);
    switch (n) {
        case 1:
        case 2:
            printf("small");
            break;
        case 3: n = 4; break;
        default:
            printf("other");
    }
    while (1) { if (n++ > 3) break; }
    for (int j = 10; j >= 0; j -= 2) printf("%d", j);
    return 0;
}`,

'c-fragment': `syntax=C
x = 0;
while (x < 10) x = x + 1;`,

'octave': `syntax='Octave'
n = input('n = ');
s = 0;
for i = 1:n
  s = s + i;  % sum
end
for k = 10:-2:0, disp(k), end
for v = [1 2 3]
  printf('%d\\n', v);
end
if s > 10
  disp('big');
elseif s > 5
  disp('medium');
else
  disp('small');
end
switch mod(n, 3)
  case 0
    disp('zero');
  case {1, 2}
    disp('nonzero');
  otherwise
    disp('?');
end
do
  n--;
until n < 0
r = sq(s);
function y = sq(x)
  y = x.^2;
end`,

'xml': `<?xml version="1.0" encoding="UTF-8"?>
<root xmlns:nsd="http://structorizer.fisch.lu" version="3.32-35" text="&#34;Demo(x)&#34;" comment="&#34;&#34;" color="ffffff" type="sub" style="nice">
	<children>
		<instruction text="&#34;x &#60;- 0&#34;,&#34;y &#60;- 1&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>
		<alternative text="&#34;x &#60; 5&#34;" comment="" color="80ff80" disabled="0">
			<qTrue>
				<instruction text="&#34;x &#60;- x + 1&#34;" comment="" color="ffffff" rotated="0" disabled="0"></instruction>
			</qTrue>
			<qFalse color="ffffff">
			</qFalse>
		</alternative>
		<case text="&#34;x&#34;,&#34;1&#34;,&#34;2&#34;,&#34;%&#34;" comment="" color="ffffff" disabled="0">
			<qCase><instruction text="&#34;OUTPUT 1&#34;" comment="" color="ffffff" disabled="0"></instruction></qCase>
			<qCase><instruction text="&#34;OUTPUT 2&#34;" comment="" color="ffffff" disabled="0"></instruction></qCase>
			<qCase></qCase>
		</case>
		<forever comment="" color="ffffff" disabled="0"><qForever><jump text="&#34;leave&#34;" comment="" color="ffffff" disabled="1"></jump></qForever></forever>
	</children>
</root>`,

'parallel-python': `syntax=Python
x = 0
parallel:
    thread:
        a = load("a")
        print(a)
    thread:
        b = load("b")
    thread:
        if x > 0: c = 1
print("done")`,

'parallel-c': `syntax=C
int main() {
    int a, b;
    parallel {
        thread { a = f(1); printf("%d", a); }
        thread { b = g(2); }
    }
    return a + b;
}`,

'parallel-octave': `syntax=Octave
parallel
  thread
    a = f(1);
    disp(a);
  thread
    b = g(2);
end
s = a + b;`,

'cpp': `syntax=C++
#include <iostream>
using namespace std;
class Stack {
public:
    void push(int x) { if (n < 10) data[n++] = x; }
    int pop() { return data[--n]; }
private:
    int data[10]; int n = 0;
};
int main() {
    int k;
    cin >> k;
    for (auto& v : values) cout << v << endl;
    try { risky(); } catch (const exception& e) { cerr << e.what(); }
    return 0;
}`,

'java': `syntax=Java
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
}`,

'csharp': `syntax=C#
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
}`,

'js': `syntax=JavaScript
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
}`,

'go': `syntax=Go
package main
import "fmt"
func sum(xs []int) int {
	s := 0
	for _, x := range xs {
		s += x
	}
	return s
}
func main() {
	var n int
	fmt.Scan(&n)
	for i := 0; i < n; i++ {
		fmt.Println(i)
	}
	for n > 0 {
		n--
	}
	for {
		break
	}
	switch {
	case n < 0:
		fmt.Println("neg")
	case n == 0:
		fmt.Println("zero")
	default:
		fmt.Println("pos")
	}
	fmt.Println(sum([]int{1, 2, 3}))
}`,

'rust': `syntax=Rust
use std::io;
fn fib(n: u32) -> u64 {
    let mut a = 0;
    let mut b = 1;
    for _ in 0..n {
        let t = a + b;
        a = b;
        b = t;
    }
    a
}
fn main() {
    let mut s = String::new();
    io::stdin().read_line(&mut s).expect("read");
    let n: u32 = s.trim().parse().unwrap();
    for i in (1..=n).rev() {
        println!("{}", fib(i));
    }
    loop {
        if n > 3 { break; }
    }
    match n {
        0 => println!("zero"),
        1 | 2 => { println!("small"); }
        _ => println!("big"),
    }
    while n > 0 { }
}`,

'kotlin': `syntax=Kotlin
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
}`,

'swift': `syntax=Swift
func greet(_ name: String) -> String {
    return "Hello, \\(name)"
}
let n = Int(readLine()!)!
for i in 0..<n {
    print(greet("x\\(i)"))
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
}`,

'pascal': `syntax=Pascal
program Primes;
var n, i: integer;

function IsPrime(k: integer): boolean;
var d: integer;
begin
  IsPrime := k > 1;
  d := 2;
  while d * d <= k do
  begin
    if k mod d = 0 then
    begin
      IsPrime := false;
      exit;
    end;
    d := d + 1;
  end;
end;

begin
  readln(n);
  for i := 1 to n do
    if IsPrime(i) then writeln(i);
  repeat
    n := n - 1
  until n <= 0;
  case n of
    0: writeln('zero');
    1, 2: writeln('small');
  else
    writeln('negative')
  end;
  for i := 10 downto 1 do write(i, ' ');
  try
    n := 10 div n;
  except
    on E: EDivByZero do writeln('div');
  end;
end.`,

'lua': `syntax=Lua
-- factorial
local function fact(n)
  if n <= 1 then
    return 1
  else
    return n * fact(n - 1)
  end
end

local n = tonumber(io.read())
for i = 1, n do
  print(i, fact(i))
end
for k, v in pairs({a = 1, b = 2}) do print(k, v) end
local i = 10
repeat
  i = i - 1
until i <= 0
while true do
  if i > 3 then break end
  i = i + 1
end
local sq = function(x) return x * x end
print(sq(3))`,

'ruby': `syntax=Ruby
def fib(n)
  return n if n < 2
  fib(n - 1) + fib(n - 2)
end

n = gets.to_i
n.times do |i|
  puts fib(i)
end
(1..n).each { |k| puts k * k }
for x in 1...5
  print x
end
case n
when 0 then puts "zero"
when 1, 2
  puts "small"
else
  puts "big"
end
begin
  n -= 1
end while n > 0
begin
  Integer("x")
rescue ArgumentError => e
  puts e.message
ensure
  puts "done"
end
until n >= 3
  n += 1
end
[1, 2].each do |v|
  puts v unless v == 2
end`,

'basic': `syntax=BASIC
10 REM Guess the number
INPUT "How many"; N
FOR I = 1 TO N STEP 2
  PRINT I; " squared is "; I * I
NEXT I
IF N > 10 THEN PRINT "big" ELSE PRINT "small"
IF N MOD 2 = 0 THEN
  PRINT "even"
ELSEIF N MOD 3 = 0 THEN
  PRINT "three"
ELSE
  PRINT "other"
END IF
DO
  N = N - 1
LOOP UNTIL N <= 0
SELECT CASE N
  CASE 0: PRINT "zero"
  CASE 1 TO 5
    PRINT "few"
  CASE ELSE
    PRINT "many"
END SELECT
WHILE N < 3
  N = N + 1
WEND
CALL Greet("Alice")
END

SUB Greet (name$)
  PRINT "Hello, "; name$
END SUB`,

'deu': `syntax=deu
programm Notenrechner
Eingabe punkte
wenn punkte >= 90 dann
  note <- 1
sonst wenn punkte >= 75 dann
  note <- 2
sonst
  note <- 3
ende
für i <- 1 bis 10 Schritt 2
  Ausgabe i
ende
für alle x in liste
  Ausgabe x
ende
solange punkte > 0
  punkte <- punkte - 10
ende
wiederhole
  punkte <- punkte + 1
bis punkte >= 5
auswahl note
  fall 1
    Ausgabe "sehr gut"
  fall 2, 3
    Ausgabe "gut"
  sonst
    Ausgabe "?"
ende
versuche
  x <- 1 / punkte
fange e
  Ausgabe e
schließlich
  Ausgabe "fertig"
ende
endlos
  aufruf schritt(x)
  wenn x > 9 dann
    verlasse
  ende
ende
zurück note`,

'rus': `syntax=rus
программа Оценки
вводить баллы
если баллы >= 90 то
  оценка <- 5
иначе если баллы >= 75 то
  оценка <- 4
иначе
  оценка <- 3
конец
для i <- 1 до 10 шаг 2
  записать i
конец
для всех x из список
  записать x
конец
пока баллы > 0
  баллы <- баллы - 10
конец
повторять
  баллы <- баллы + 1
до баллы >= 5
выбор оценка
  при 5
    записать "отлично"
  при 4, 3
    записать "хорошо"
  иначе
    записать "?"
конец
попытка
  x <- 1 / баллы
перехват e
  записать e
наконец
  записать "готово"
конец
параллельно
поток
  a <- 1
поток
  b <- 2
конец
вернуть оценка`,

'ukr': `syntax=ukr
програма Оцінки
ввести бали
якщо бали >= 90 то
  оцінка <- 5
інакше
  оцінка <- 4
кінець
для i <- 1 до 10 крок 2
  вивести i
кінець
поки бали > 0
  бали <- бали - 10
кінець
повторювати
  бали <- бали + 1
до бали >= 5
вибір оцінка
  при 5
    вивести "відмінно"
  решта
    вивести "?"
кінець`,

'fra': `syntax=fra
programme Moyenne
lire n
si n > 0 alors
  écrire "positif"
sinon si n = 0 alors
  écrire "zéro"
sinon
  écrire "négatif"
fin
pour i <- 1 à n, pas = 2
  écrire i
fin
pour tout x en liste
  écrire x
fin
tant que n > 0
  n <- n - 1
fin
répéter
  n <- n + 1
jusqu'à n >= 3
sélection n
  cas 1
    écrire "un"
  défaut
    écrire "autre"
fin
essayer
  x <- 1 / n
attraper e
  écrire e
fin`,

'spa': `syntax=spa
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
fin`,

'nld': `syntax=nld
programma Gemiddelde
INVOER n
als n > 0 dan
  UITVOER "positief"
anders
  UITVOER "niet positief"
einde
voor i <- 1 tot n stap 2
  UITVOER i
einde
voorelke x in lijst
  UITVOER x
einde
zolang n > 0
  n <- n - 1
einde
herhaal
  n <- n + 1
totdat n >= 3
in-geval n
  bij 1
    UITVOER "een"
  anderszins
    UITVOER "ander"
einde`,

'error': `if x > 1 then
  y <- 2
`,
};
