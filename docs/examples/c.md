# C

Functions → subroutines, main → program, simple for loops → counting loops, printf/scanf → OUTPUT/INPUT, switch → CASE.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=C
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
        printf("%d\n", sum(n));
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
}
```

Result:

![C 1](img/c-1.svg)
![C 2](img/c-2.svg)
