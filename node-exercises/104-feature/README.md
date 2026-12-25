# 104 · Practice: a feature, from the spec to the diff

Kaiki's API can already list the ferries to one island. Now passengers want to see only what they can afford. `SPEC.md` says exactly what to build.

Do it in this order, **with or without an AI agent**:

1. Read `SPEC.md`, `ferries.js` and `ferries.test.js`.
2. Write the tests for the feature in **`feature.test.js`**, at least one for each point of the spec. Run `node --test feature.test.js`: they must fail, because there is no feature yet.
3. Change **`ferries.js`** until they pass.
4. Look at the difference between the old and the new `ferries.js`. Is there anything in it that the spec does not ask for?

If you work with Claude Code, start it in this folder. `CLAUDE.md` is there for it. A good first message is:

```
Read SPEC.md and ferries.js. Tell me your plan, and what is not clear. Do not change anything yet.
```

`check-feature.test.js` (do not change it) tests your `ferries.js`, and it tries **your tests** on broken versions of the feature: they must catch each one.

Check everything with `node --test`.
