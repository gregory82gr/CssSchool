# Project 8 · Ask Kaiki

A visitor types “Which is the cheapest ferry to Naxos?”, and Kaiki answers with a sentence and the right ferries. You build the server side of this assistant, make it safe, and test it.

You need **no AI account and no key**. `mock-claude.js` is a pretend Claude API that runs on your computer. The tests use it, and so does

```
npm run demo
```

which starts the page on http://localhost:3000. (It gives an error message until step 2 is done.)

| Step | Write | Tests |
|---|---|---|
| 1 · Call Claude | `claude.js`: the request, a time limit, clear errors, one second try, the JSON answer | `node --test step1-claude.test.js` |
| 2 · The route | `prompt.js`, `limits.js` and `POST /api/ask` in `server.js` | `node --test step2-ask.test.js` |
| 3 · Trust nothing | `check-answer.js`, and a bug in `public/app.js` | `node --test step3-safety.test.js` |
| 4 · Evals | `evals/cases.js`: at least eight questions with what must be true of the answer | `node --test step4-evals.test.js` |

The details of every step are in Web School, Project 8, and in the comments of each file.

## Where the text comes from

- `data/routes.json` is Kaiki's own timetable.
- `data/notices.json` holds messages that the ferry companies send. **Other people write them**, so you cannot trust them. Read all three.

## With the real Claude (optional)

Everybody uses **their own key**. It costs money, but very little: one question is a small part of a cent.

1. Open the [Claude Console](https://platform.claude.com/) and make an account. You pay in advance: buy a small credit under *Billing*. A chat plan such as Claude Pro does not pay for the API.
2. Set a **monthly spend limit** under *Spend limits*.
3. Make a key under [API keys](https://platform.claude.com/keys/api-keys). The Console shows it only once.
4. Copy `.env.example`, name the copy `.env`, and write your key after `ANTHROPIC_API_KEY=`. Windows sometimes adds `.txt` to the name: remove it.
5. `npm start` runs the page, and `npm run evals:real` runs your cases, both with the real model.

The key stays on your computer: the program sends it only to the Claude API. `.gitignore` keeps `.env` out of Git. Never send the key to anybody, and never type it into a website. When you no longer need it, delete it in the Console.

Before you put it online: a host such as Render stands between the visitor and your server, so `req.socket.remoteAddress` is the address of the host for everybody. Read in its documentation which header holds the address of the visitor.
