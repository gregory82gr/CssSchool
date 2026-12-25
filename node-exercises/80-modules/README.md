# 72 · Fix it: a receipt in two files

**receipt.js** adds up the prices given in the terminal and prints them with and without VAT (24%). The helpers live in **prices.js**:

```
node receipt.js 10 15
Net €25.00 · with VAT €31.00
```

It does not run. There are three bugs, in the two files:

1. `withVat` is never exported from prices.js;
2. receipt.js uses `require`, the old CommonJS way. This folder uses ES modules (`"type": "module"` in package.json), so use `import`;
3. the path has no `.js` ending. In ES modules you must write the whole file name: `'./prices.js'`.

Check with `node --test`.
