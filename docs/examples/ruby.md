# Ruby

def, n.times / each / upto blocks → loops, statement modifiers (x if c), case/when, begin/rescue/ensure, gets/puts.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Ruby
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
end
```

Result:

![Ruby 1](img/ruby-1.svg)
![Ruby 2](img/ruby-2.svg)
