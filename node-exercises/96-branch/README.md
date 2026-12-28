# 87 · Practice: a branch for dark mode

You will add a dark mode to the Kaiki page on a **branch**, so `main` stays safe while you work, and then **merge** it.

First, make the repository: in this folder, run

```
node setup.js
```

It runs `git init` and makes the first commit for you, on a branch called `main`. Then:

1. Make a new branch called `dark-mode` and switch to it: `git switch -c dark-mode`.
2. In `style.css`, add a dark mode: a `@media (prefers-color-scheme: dark)` block that gives `body` a dark `background` and a light `color`.
3. Commit it on `dark-mode`, with a message that says what it does.
4. Go back to `main` (`git switch main`) and merge the branch: `git merge dark-mode`.

`git log --oneline --graph --all` shows what you did. Check with `node --test`.
