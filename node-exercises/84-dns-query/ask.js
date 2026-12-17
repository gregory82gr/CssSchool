// Ask a real DNS resolver: node ask.js <name> <resolver address>
import { lookup } from './dns.js';

const [name = 'gregory82gr.github.io', host = '1.1.1.1'] = process.argv.slice(2);
const answer = await lookup(name, { host, port: 53 });
if (answer.rcode === 3) console.log('No such name.');
for (const { address, ttl } of answer.answers) console.log(`${address}  (TTL ${ttl} s)`);
