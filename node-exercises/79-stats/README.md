# 71 · Fix it: numbers from the terminal

**stats.js** should add up the numbers given in the terminal:

```
node stats.js 4 8 15
3 numbers · total 27 · average 9
```

With no numbers, it should explain how to use it, and end with exit code 1 (a sign for other programs that something went wrong):

```
node stats.js
Give me some numbers, like: node stats.js 4 8 15
```

It has three bugs. Find and fix them, then check with `node --test`:

1. it also counts the path of the file as a number;
2. the numbers are joined as text ("4" + "8" is "48"), not added;
3. with no numbers it divides by zero, prints `NaN`, and ends with exit code 0.
