// Try it: node ping-cli.js <host> <port>
import { ping } from './ping.js';

const [host = '127.0.0.1', port = '7008'] = process.argv.slice(2);
const result = await ping(host, Number(port), { count: 4, timeout: 1000 });
result.rtts.forEach((ms, i) => console.log(`ping ${i + 1}: ${ms === null ? 'lost' : ms.toFixed(1) + ' ms'}`));
console.log(`${result.sent} sent, ${result.received} received, ${result.lost} lost`);
