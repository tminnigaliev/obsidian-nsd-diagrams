# Go

func, for in all its forms (counting, while, endless, range), switch without break, fmt.Scan/Println.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Go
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
}
```

Result:

![Go 1](img/go-1.svg)
![Go 2](img/go-2.svg)
