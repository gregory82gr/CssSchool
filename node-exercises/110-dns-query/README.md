# 102 · Practice: a DNS question in bytes

DNS is a binary protocol (RFC 1035). In **dns.js** you write the two functions that turn a name into the bytes of a DNS question, and the bytes of an answer back into addresses.

1. **`buildQuery(id, name)`** returns a Buffer:
   - a 12-byte **header**: the `id` (2 bytes), the flags `0x0100` (“recursion desired”), the number of questions `1`, then three counts of `0` (answers, authority, additional). Every number is big-endian.
   - the **question**: the name as labels, each one a length byte and then its letters (`gregory82gr.github.io` → `11 gregory82gr 6 github 2 io`), a `0` byte to end the name, then the type `1` (A) and the class `1` (IN), 2 bytes each.
2. **`parseAnswer(buf)`** returns `{ id, rcode, answers: [{ address, ttl }] }`:
   - `id` is the first 2 bytes, `rcode` the lowest 4 bits of the flags (0 = no error, 3 = no such name);
   - skip the question (its name, then 4 bytes), then read each answer record: name, type (2), class (2), TTL (4), data length (2), data. Keep only A records (type 1): their 4 data bytes are the address.

`skipName(buf, at)` and `lookup()` are ready.

Check with `node --test`: the tests start a small pretend DNS server on your own computer. Then ask a real resolver (this needs the internet):

```
node ask.js gregory82gr.github.io 1.1.1.1
```
