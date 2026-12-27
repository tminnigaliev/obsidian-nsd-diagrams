# Rust

fn, for in ranges (0..n, 1..=n, .rev()), loop, match → CASE, println!, the last expression → return.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Rust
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
}
```

Result:

![Rust 1](img/rust-1.svg)
![Rust 2](img/rust-2.svg)
