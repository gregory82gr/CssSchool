# 103 · Practice: what an agent cannot see

This small project makes a timetable page for the harbour. It has two traps that nobody finds by reading only one file. Look around first:

- `ferries.json` is the data;
- `scripts/build.js` makes `public/timetable.html` from it;
- `build.test.js` checks the page (it is one of the tests of this project);
- `.env` holds a password (an invented one).

Write two files for an agent such as Claude Code. You do not need the agent itself: `node --test` checks the files.

**1. `CLAUDE.md`**, at most 40 lines, with only what is hard to find out from the code:

- the command that builds the page;
- the command that runs the tests;
- `public/timetable.html` is made by the script: nobody edits it by hand, because the next build would overwrite the change;
- prices in `ferries.json` are in **cents**, not in euros.

Do not copy the list of files or the password into it.

**2. `.claude/settings.json`**, with the rules that must have no exceptions:

- reading `.env` is denied: `"Read(./.env)"`;
- editing `public/timetable.html` is denied: `"Edit(./public/timetable.html)"`;
- `git push` always asks first: `"Bash(git push *)"`.

The form is `{ "permissions": { "ask": [ … ], "deny": [ … ] } }`.

Check with `node --test`. A folder whose name starts with a dot may be hidden in your file manager; in VS Code you see it.
