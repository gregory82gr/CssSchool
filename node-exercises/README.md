# Web School · Node.js exercises

These are the exercises for **Level 4 · Server side (Node.js)**, **Level 5 · Under the hood**, **Level 6 · Build with AI** and Project 10 of **Level 7 · Databases** in Web School. Each folder is one exercise, named after its chapter (for example `94-hello` belongs to chapter 94, `110-dns-query` to chapter 110).

## What you need

- **Node.js 22.13 or newer** (Web School uses Node.js 26 LTS; the exercises with a database need at least 22.13). See *Set up your computer* in Web School.
- **Git**, for the exercises of chapter 104 (`104-…`). The same page shows how to install it.
- A code editor, for example Visual Studio Code.
- No AI account or key for the exercises of Level 6: you can do them alone, or with an agent if you have one. If you want to try the real Claude in `124-ask` or `p8-ask-kaiki`, use your own key: their `README.md` shows how.
- No internet: nothing needs to be installed with npm, and the network exercises of Level 5 test against small servers that start on your own computer. The TLS exercise (`114-tls-check`) and Project 7 (`p7-kaiki-packets`) bring their own test certificate for `localhost`; its key is public and is used only by the tests.

## How to do an exercise

1. Open a terminal in this folder (in VS Code: *Terminal → New Terminal*).
2. Go into the exercise folder, for example: `cd 94-hello`
3. Read its `README.md`, and change the file it names.
4. Check your work: `node --test`
5. Every test shows ✔ when you are done. A ✖ comes with a message that says what is still wrong.

To check every exercise at once, run `npm test` in this folder.

Stuck? Each exercise in Web School has a hint and the solution.
