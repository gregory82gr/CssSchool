# 96 · Practice: call Claude from Node

Write the function that every AI feature needs: it sends a question to the Claude API and gives back the text of the answer, or a clear error.

You need **no account and no key**. The tests start a pretend Claude API on your own computer (`mock-claude.js`). It is strict: it checks your request as the real one does, but its answers are fixed.

Write `askClaude(question, options)` in **`claude.js`**:

1. Without `apiKey`, throw an error whose message contains `API key`, and send nothing.
2. Send a `POST` to `url + '/v1/messages'` with the headers `content-type`, `x-api-key` and `anthropic-version: 2026-10-21`.
3. The body is JSON: `model`, `max_tokens`, `system`, `messages` with the question as one `user` message, and `output_config: { effort: 'low' }`.
4. Stop waiting after `timeout` milliseconds: `signal: AbortSignal.timeout(timeout)`.
5. If the status is not 2xx, throw an error with a property `status` (for example 429). Never put the key into the message.
6. If `stop_reason` is not `end_turn`, throw an error with a property `reason` (for example `max_tokens` or `refusal`): the answer is cut off or missing.
7. Otherwise return the text: the blocks of `content` whose `type` is `text`, joined. The first block may be something else.

Check with `node --test`.

**Optional, with a real key** (it costs a small part of a cent): make a key in the Claude Console, set a spend limit there, put `ANTHROPIC_API_KEY=…` into a file `.env` in this folder, and run

```
node --env-file=.env try.js "What is a ferry?"
```

The file `.gitignore` keeps `.env` out of Git. Do not send the key to anybody.
