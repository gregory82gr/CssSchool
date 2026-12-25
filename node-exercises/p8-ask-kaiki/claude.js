// Step 1: one call to the Claude API. It returns the answer as an object.
//
//   askClaude({ system, message, schema }, { apiKey, url, model, timeout, wait })
//
// 1. No apiKey: throw an error whose message contains "API key". Send nothing.
// 2. POST to url + '/v1/messages', with the three headers of chapter 103. The body has
//    model, max_tokens (2000), system, messages (one user message) and
//    output_config: { effort: 'low', format: { type: 'json_schema', schema } }
// 3. Give up after `timeout` ms: AbortSignal.timeout(timeout)
// 4. Status 429, or 500 and more: wait `wait` ms and try once more, not more often.
//    Any other error status: do not try again, the same request would fail again.
//    In the end, throw an error with the property `status`.
// 5. stop_reason is not 'end_turn': throw an error with the property `reason`.
// 6. Join the text blocks and return JSON.parse of the text.
//    If it is not JSON: throw an error with reason 'bad_json'.
//
// The key must never be in an error message.
export async function askClaude({ system, message, schema }, {
  apiKey = process.env.ANTHROPIC_API_KEY,
  url = 'https://api.anthropic.com',
  model = 'claude-haiku-5-5',
  timeout = 20_000,
  wait = 1000,
} = {}) {
  // Your code
}
