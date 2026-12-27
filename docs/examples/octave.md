# GNU Octave / MATLAB

Script code and functions, for i = a:s:b, do…until, switch/case/otherwise, input/disp/printf.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax='Octave'
n = input('n = ');
s = 0;
for i = 1:n
  s = s + i;  % sum
end
for k = 10:-2:0, disp(k), end
for v = [1 2 3]
  printf('%d\n', v);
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
end
```

Result:

![GNU Octave / MATLAB 1](img/octave-1.svg)
![GNU Octave / MATLAB 2](img/octave-2.svg)
