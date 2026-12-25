import dgram from 'node:dgram';

// Send "ping 1", "ping 2", ... one at a time over UDP.
// Wait for the answer with the same number, or for the timeout.
// Returns { sent, received, lost, rtts } (rtts: ms for each ping, or null if lost)
export async function ping(host, port, { count = 4, timeout = 1000 } = {}) {
  const socket = dgram.createSocket('udp4');
  let waiting = null; // { n, done } for the ping we wait for now

  socket.on('message', (message) => {
    // A late answer to an earlier ping has another number: ignore it
    if (waiting && message.toString() === 'ping ' + waiting.n) waiting.done(true);
  });

  const rtts = [];
  for (let n = 1; n <= count; n++) {
    const started = performance.now();
    const answered = await new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), timeout);
      waiting = { n, done: (ok) => { clearTimeout(timer); resolve(ok); } };
      socket.send('ping ' + n, port, host);
    });
    waiting = null;
    rtts.push(answered ? performance.now() - started : null);
  }
  socket.close();

  const received = rtts.filter((ms) => ms !== null).length;
  return { sent: count, received, lost: count - received, rtts };
}
