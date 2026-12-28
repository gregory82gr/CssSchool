# 87 · Fix it: a secret in the repository

Someone committed the `.env` file, with the API key of the ferry company, into the repository. Before this goes to GitHub, take it out.

First, make the repository as it is now: in this folder, run

```
node setup.js
```

`git ls-files` lists what is in the repository: you will see `.env` there. Fix it, so that:

1. `.env` is **no longer in the repository**, but still on your disk (the server needs it): `git rm --cached .env`;
2. `.env` is listed in `.gitignore`, so it cannot be added again by mistake;
3. there is a file `.env.example`, committed, with the **names** of the settings and no values (`API_KEY=` and `PORT=`), so the next person knows what to put in their own `.env`;
4. all of it is committed, with a message that says what changed.

Check with `node --test`.

**Important:** the old commit still contains the key. Anyone who can read the history can find it. In a real project, the key must now be treated as public: ask for a **new** key and stop using the old one.
