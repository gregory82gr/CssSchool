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
export function createChat() {
  const people = new Map(); // socket → name, only for people who gave a name

  const toOthers = (socket, line) => {
    for (const [other] of people) if (other !== socket) other.write(line + '\n');
  };

  function onLine(socket, line) {
    if (!people.has(socket)) {
      const name = line || 'guest';
      people.set(socket, name);
      socket.write(`Hello, ${name}. Type a message, /who or /quit.\n`);
      toOthers(socket, `* ${name} joined`);
    } else if (line === '/who') {
      socket.write(`* Online: ${[...people.values()].join(', ')}\n`);
    } else if (line === '/quit') {
      socket.end('* Bye\n');
    } else if (line) {
      toOthers(socket, `${people.get(socket)}: ${line}`);
    }
  }

  return net.createServer((socket) => {
    socket.setEncoding('utf8'); // keeps half a Greek letter until the rest arrives
    socket.write('Welcome to the Kaiki chat. Your name?\n');

    // TCP is a stream of bytes, not of messages (chapter 112):
    // collect, and handle only whole lines.
    let buffer = '';
    socket.on('data', (text) => {
      buffer += text;
      let end;
      while ((end = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, end).replace(/\r$/, '').trim();
        buffer = buffer.slice(end + 1);
        onLine(socket, line);
      }
    });

    socket.on('close', () => {
      const name = people.get(socket);
      if (name === undefined) return;
      people.delete(socket);
      toOthers(socket, `* ${name} left`);
    });
    socket.on('error', () => {}); // a client that vanishes is not a server crash
  });
}
