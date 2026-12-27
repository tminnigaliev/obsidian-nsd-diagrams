# Lua

function/local function, numeric and generic for, repeat…until, io.read/print.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Lua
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
print(sq(3))
```

Result:

![Lua 1](img/lua-1.svg)
![Lua 2](img/lua-2.svg)
