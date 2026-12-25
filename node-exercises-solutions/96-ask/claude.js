export async function askClaude(question, {
  apiKey = process.env.ANTHROPIC_API_KEY,
  url = 'https://api.anthropic.com',
  model = 'claude-haiku-5-5',
  system = 'Answer in one or two short sentences.',
  maxTokens = 2000,
  timeout = 30_000,
} = {}) {
  if (!apiKey) throw new Error('There is no API key. Set ANTHROPIC_API_KEY.');

  const response = await fetch(url + '/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2026-10-21',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: question }],
      output_config: { effort: 'low' },
    }),
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok) {
    throw Object.assign(new Error('The Claude API answered with status ' + response.status), { status: response.status });
  }

  const message = await response.json();
  if (message.stop_reason !== 'end_turn') {
    throw Object.assign(new Error('The answer is not complete'), { reason: message.stop_reason });
  }
  return message.content.filter((block) => block.type === 'text').map((block) => block.text).join('');
}
