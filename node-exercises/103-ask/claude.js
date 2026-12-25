export async function askClaude(question, {
  apiKey = process.env.ANTHROPIC_API_KEY,
  url = 'https://api.anthropic.com',
  model = 'claude-haiku-5-5',
  system = 'Answer in one or two short sentences.',
  maxTokens = 2000,
  timeout = 30_000,
} = {}) {
  // Your code
}
