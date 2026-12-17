import dgram from 'node:dgram';

// Send "ping 1", "ping 2", ... one at a time over UDP.
// Wait for the answer with the same number, or for the timeout.
// Returns { sent, received, lost, rtts } (rtts: ms for each ping, or null if lost)
export async function ping(host, port, { count = 4, timeout = 1000 } = {}) {
  // Your code here
}
