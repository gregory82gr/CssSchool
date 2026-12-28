# 105 · Practice: a UDP ping

UDP sends a datagram and forgets it. If you want to know whether it arrived, and how long the trip took, you must do it yourself: number your messages, wait, and decide when to give up. That is what you build here, with `node:dgram`.

**server.js** is ready: a UDP echo server that sends every datagram back to where it came from.

In **ping.js**, write `ping(host, port, { count = 4, timeout = 1000 })`:

1. Create one UDP socket: `dgram.createSocket('udp4')`.
2. Send `ping 1`, then wait for the answer `ping 1`, or for the timeout. Then send `ping 2`, and so on: **one at a time**.
3. Measure each round trip with `performance.now()`, in ms.
4. Ignore any answer whose number is not the one you are waiting for: it is a **late** answer to an earlier ping.
5. Close the socket and return `{ sent, received, lost, rtts }`. `rtts` has one entry per ping: its time in ms, or `null` if it was lost.

Check with `node --test`. The tests use an unkind echo server on your own computer: it drops one ping and answers another one too late.

Try it by hand with two terminals:

```
node server.js
node ping-cli.js 127.0.0.1 7008
```
