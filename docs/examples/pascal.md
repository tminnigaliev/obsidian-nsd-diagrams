# Pascal / Delphi

program/procedure/function, begin…end, for…to/downto, repeat…until, case…of, try…except, readln/writeln.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=Pascal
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
end.
```

Result:

![Pascal / Delphi 1](img/pascal-1.svg)
![Pascal / Delphi 2](img/pascal-2.svg)
