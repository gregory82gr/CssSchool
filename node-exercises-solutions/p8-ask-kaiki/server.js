import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { askClaude } from './claude.js';
import { buildPrompt } from './prompt.js';
import { createLimiter } from './limits.js';
import { checkAnswer } from './check-answer.js';
import { ANSWER_SCHEMA } from './schema.js';

const PUBLIC = join(import.meta.dirname, 'public');
const DATA = join(import.meta.dirname, 'data');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Reads a JSON body of at most 10 000 bytes (chapter 105)
async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 10_000) throw Object.assign(new Error('The body is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function sendFile(res, pathname) {
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (name.includes('..') || !TYPES[extname(name)]) return false;
  try {
    const body = await readFile(join(PUBLIC, name));
    res.writeHead(200, { 'Content-Type': TYPES[extname(name)] });
    res.end(body);
    return true;
  } catch (err) {
    if (err.code === 'ENOENT') return false;
    throw err;
  }
}

// claude: options for askClaude (the tests give the url of the pretend API)
// limits: options for createLimiter
export async function createApp({ claude = {}, limits = {} } = {}) {
  const routes = JSON.parse(await readFile(join(DATA, 'routes.json'), 'utf8'));
  const notices = JSON.parse(await readFile(join(DATA, 'notices.json'), 'utf8'));
  const allow = createLimiter(limits);

  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const { pathname } = new URL(req.url, 'http://localhost');

      // Step 2: POST /api/ask with { question }
      // 1. The question is a text of 1 to 300 characters after trim(). If not: 400 { error }
      // 2. allow(req.socket.remoteAddress) says no: 429 { error }
      // 3. buildPrompt, then askClaude with ANSWER_SCHEMA and the options in `claude`
      // 4. 200 with checkAnswer(raw, routes)
      // If askClaude throws: console.error the status or the reason (not the question: it is
      // private), and answer 503 { error: 'The assistant is not available. The timetable still works.' }
      if (pathname === '/api/ask' && req.method === 'POST') {
        const body = await readJson(req);
        const question = typeof body?.question === 'string' ? body.question.trim() : '';
        if (question === '' || question.length > 300) return send(res, 400, { error: 'Please write a question of 1 to 300 characters.' });
        if (!allow(req.socket.remoteAddress)) return send(res, 429, { error: 'That was a lot of questions. Please wait a little.' });
        let raw;
        try {
          raw = await askClaude({ ...buildPrompt(question, routes, notices), schema: ANSWER_SCHEMA }, claude);
        } catch (err) {
          console.error('Ask Kaiki:', err.status ?? err.reason ?? err.message);
          return send(res, 503, { error: 'The assistant is not available. The timetable still works.' });
        }
        return send(res, 200, checkAnswer(raw, routes));
      }

      if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found' });
      if (req.method === 'GET' && (await sendFile(res, pathname))) return;
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    } catch (err) {
      if (err instanceof SyntaxError) return send(res, 400, { error: 'The body is not valid JSON.' });
      if (err.status === 413) return send(res, 413, { error: err.message });
      console.error(err);
      send(res, 500, { error: 'Something went wrong.' });
    }
  });
}
