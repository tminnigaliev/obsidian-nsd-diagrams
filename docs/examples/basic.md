# BASIC (QBasic, FreeBASIC, Visual Basic)

Line numbers and REM are ignored; FOR…NEXT, DO…LOOP UNTIL, SELECT CASE, single-line IF, SUB/FUNCTION, PRINT/INPUT.

Source (in Obsidian this block is drawn as the diagram):

```nsd
syntax=BASIC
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
END SUB
```

Result:

![BASIC (QBasic, FreeBASIC, Visual Basic) 1](img/basic-1.svg)
![BASIC (QBasic, FreeBASIC, Visual Basic) 2](img/basic-2.svg)
