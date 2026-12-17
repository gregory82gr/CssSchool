// A tiny client for the chat: node chat-client.js [host] [port]
// (nc localhost 7007 or telnet localhost 7007 work too.)
import net from 'node:net';

const host = process.argv[2] || 'localhost';
const port = Number(process.argv[3]) || 7007;
const socket = net.connect(port, host);
socket.pipe(process.stdout);
process.stdin.pipe(socket);
socket.on('close', () => process.exit(0));
socket.on('error', (err) => { console.error(err.message); process.exit(1); });
