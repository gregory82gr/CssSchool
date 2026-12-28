# 104 · Fix it: an echo server that trusts the chunks

**server.js** is a TCP server, with no HTTP at all: a client sends lines of text, and the server answers each line with `echo: ` and the line. `bye` ends the conversation.

It works when you type slowly, and breaks on a real network, because **TCP is a stream of bytes, not of messages**. One `'data'` event can hold half a line, or three lines, or half of a Greek letter (2 bytes in UTF-8). Fix the three bugs:

1. **Collect** the bytes in a buffer, and answer only **whole lines**, ending with `\n`. A line may also end with `\r\n` (as `telnet` and Windows send): remove the `\r`.
2. A letter cut between two chunks must not break: let the socket decode the text for you with `socket.setEncoding('utf8')`, which keeps half a letter until the rest arrives.
3. The line `bye` must answer `bye!` and **close** the connection with `socket.end()`.

Check with `node --test`: the tests send lines cut in odd places, with pauses. Try it by hand with `node start.js` and, in a second terminal, `nc localhost 7007` (or `telnet localhost 7007`).
