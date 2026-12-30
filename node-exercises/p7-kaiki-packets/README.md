# Project 7 · Follow Kaiki’s packets

In this last project you follow one load of a real page down the layers of Part T, and write two small network programs yourself. Nothing to install: only Node.js.

| Step | What | Check |
|---|---|---|
| 1 · The waterfall | Read the timing of a page load in DevTools, and draw it | in Web School |
| 2 · Trace it by hand | `trace.js`: DNS, then TCP, then TLS, then HTTP/1.1, each phase timed | `node --test step2-trace.test.js` |
| 3 · A chat over raw TCP | Fix `chat.js`, a chat server with no HTTP at all | `node --test step3-chat.test.js` |
| 4 · Your trip report | Fill in `TRIP-REPORT.md` for your own live page | the checklist in Web School |

Run all the tests with `npm test`. The details of every step are in Web School, Project 7.

## Try it for real

- `npm run trace -- https://gregory82gr.github.io/CssSchool/` traces a real page, over the internet. Try your own Kaiki address from Project 6 too.
- `npm run chat` starts the chat on port 7007. In two other terminals, run `node chat-client.js` and talk to yourself. Someone on the same Wi-Fi can join with `node chat-client.js <your IP address>` (chapter 109 shows how to find it).

## About the test certificate

The tests start a pretend HTTPS server on your own computer. `test-cert.pem` and `test-key.pem` are a self-signed certificate for `localhost`, made only for these tests: the key is public on purpose and protects nothing. Never use it for a real site.
