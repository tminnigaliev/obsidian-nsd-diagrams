# C++

Class methods → Class.method, range-for → FOR-IN, cin/cout → INPUT/OUTPUT, try/catch → TRY.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=C++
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
}
```

Result:

![C++ 1](img/cpp-1.svg)
![C++ 2](img/cpp-2.svg)
![C++ 3](img/cpp-3.svg)
