# 73 · Practice: notes saved in a file

**notes.js** keeps short notes in a JSON file, so they are still there the next time the program runs. Write its two functions:

- `listNotes(file)` reads the file and returns the array of notes in it. If the file does not exist yet (the error code is `'ENOENT'`), there are no notes: return `[]`. Any other error (for example a file that is not valid JSON) must still be thrown.
- `addNote(file, text)` adds `text` at the end of the notes, saves them back to the file as JSON with 2 spaces of indentation (`JSON.stringify(notes, null, 2)`), and returns how many notes there are now.

**cli.js** is ready; try it when the tests pass:

```
node cli.js add "Buy ferry tickets"
1 notes
node cli.js add "Pack sun cream"
2 notes
node cli.js list
1. Buy ferry tickets
2. Pack sun cream
```

Check with `node --test`.
