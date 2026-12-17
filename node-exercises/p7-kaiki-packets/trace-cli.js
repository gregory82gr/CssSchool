// Trace a real page: node trace-cli.js https://gregory82gr.github.io/CssSchool/
import { trace } from './trace.js';

const url = process.argv[2] || 'https://gregory82gr.github.io/CssSchool/';
const r = await trace(url);
const bar = (ms) => '█'.repeat(Math.max(1, Math.round(ms / 5)));
console.log(`${url}\n${r.address} · ${r.protocol} · ALPN ${r.alpn} · ${r.status} · ${r.bytes} bytes\n`);
for (const k of ['dns', 'tcp', 'tls', 'wait', 'download']) {
  console.log(`${k.padEnd(9)}${String(r[k]).padStart(7)} ms  ${bar(r[k])}`);
}
console.log(`${'total'.padEnd(9)}${String(r.total).padStart(7)} ms`);
for (const h of ['server', 'cache-control', 'age', 'x-cache', 'etag']) {
  if (r.headers[h]) console.log(`${h}: ${r.headers[h]}`);
}
