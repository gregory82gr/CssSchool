# 105 · Practice: call Claude from Node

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

## With the real Claude (optional)

Everybody uses **their own key**. It costs money, but very little: one question is a small part of a cent.

1. Open the [Claude Console](https://platform.claude.com/) and make an account. You pay in advance: buy a small credit under *Billing*. A chat plan such as Claude Pro does not pay for the API.
2. Set a **monthly spend limit** under *Spend limits*.
3. Make a key under [API keys](https://platform.claude.com/keys/api-keys). The Console shows it only once.
4. Copy `.env.example`, name the copy `.env`, and write your key after `ANTHROPIC_API_KEY=`. Windows sometimes adds `.txt` to the name: remove it.
5. Run `node try.js "What is a ferry?"`

The key stays on your computer: the program sends it only to the Claude API. `.gitignore` keeps `.env` out of Git. Never send the key to anybody, and never type it into a website. When you no longer need it, delete it in the Console.
