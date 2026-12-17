import net from 'node:net';

// The Kaiki harbour chat: a TCP server with no HTTP at all, only lines of text.
//
//   server → new client   Welcome to the Kaiki chat. Your name?
//   client                Eleni
//   server → Eleni        Hello, Eleni. Type a message, /who or /quit.
//   server → the others   * Eleni joined
//   client                The 08:15 boat is late
//   server → the others   Eleni: The 08:15 boat is late
//   client                /who
//   server → Eleni        * Online: Eleni, Nikos
//   client                /quit            (or the connection closes)
//   server → the others   * Eleni left
//
// A teammate wrote this first version. It works when you type slowly by hand,
// but not on a real network: see the README.
export function createChat() {
  const people = new Map(); // socket → name

  return net.createServer((socket) => {
    socket.write('Welcome to the Kaiki chat. Your name?\n');

    socket.on('data', (chunk) => {
      const text = chunk.toString().trim();
      if (!people.has(socket)) {
        people.set(socket, text);
        socket.write(`Hello, ${text}. Type a message, /who or /quit.\n`);
        return;
      }
      for (const [other] of people) {
        if (other !== socket) other.write(`${people.get(socket)}: ${text}\n`);
      }
    });
  });
}
