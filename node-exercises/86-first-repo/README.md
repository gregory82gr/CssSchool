# 79 · Practice: your first repository

This folder is a small website: `index.html` and `style.css`. It also has two things that must **not** go into Git:

- `.env`, with a pretend secret (a real project keeps passwords and keys there);
- `node_modules/`, a folder that `npm install` can always make again.

Do this in a terminal, in this folder:

1. Make this folder a Git repository: `git init`.
2. Write a file called `.gitignore` that ignores `node_modules/` and `.env` (one per line). Check with `git status`: they must not be listed.
3. Add everything else and make your first commit, with a message that says what it does, such as `git commit -m "Add the ferry page"`.
4. Change `index.html` (for example, add a paragraph with the opening hours), then commit that change with a message of its own.

When `git status` says *nothing to commit, working tree clean*, check with `node --test`.

Each commit message must say what changed, in at least three words. “update”, “fix” or “stuff” will not pass.
