# 72 · Practice: write a package.json

**package.json** describes a project: its name, its version, how to run it and what it needs. This one is almost empty. Change it so that it has:

- `"version"`: `"1.1.0"`;
- `"description"`: `"Small tools for ferry timetables"`;
- `"type"`: `"module"`, so that `.js` files are ES modules (`import` and `export`);
- `"scripts"` with two commands: `"start"` runs `node app.js`, and `"test"` runs `node --test`;
- `"engines"` saying it needs Node.js 22 or newer: `{ "node": ">=22" }`.

Keep `"name"`. Remember: JSON needs double quotes around every name and text, and commas between the parts, but no comma after the last one.

Then try the scripts:

```
npm start
ferry-tools 1.1.0 · Small tools for ferry timetables
npm test
```
