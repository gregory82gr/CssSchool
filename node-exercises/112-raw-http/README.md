# 104 · Practice: speak HTTP yourself

`fetch()` hides a lot. Under it there is only a TCP connection and some lines of text. In **raw.js** you write `rawGet(url)` with **no HTTP library at all**, only `node:net`:

1. When the connection is open, **write the request**: the request line `GET /path HTTP/1.1`, the header `Host: host:port`, the header `Connection: close` (so the server closes the connection when the answer is complete), and an **empty line**. Every line ends with `\r\n`, as HTTP/1.1 requires (RFC 9112).
2. In `parse(text)`, split the answer at the first empty line (`\r\n\r\n`): the **head** before it, the **body** after it.
3. Read the status line, such as `HTTP/1.1 404 Not Found`, into `status` (a number) and `statusText`.
4. Read every header line, `Name: value`, into an object with **lower-case** names.

The answer is complete when the server closes the connection (the `'end'` event): that is what `Connection: close` asks for.

Check with `node --test`: the tests start a small HTTP server on your computer. Then try a real site that still answers plain HTTP on port 80:

```
node get.js http://example.com/
```
