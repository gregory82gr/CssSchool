# 107 · Practice: a server that says “nothing changed”

**server.js** serves the files in a folder, like GitHub Pages does (with the path check of chapter 105). Every visit downloads every file again. Teach it HTTP caching (RFC 9111):

1. **ETag.** Send an `ETag` header with every file: a short fingerprint of this version, in double quotes. Make it from the file’s size and its last change time, for example `"1a3-19431f6b2c8"` (both in hex). It must change when the file changes.
2. **304 Not Modified.** When the request has `If-None-Match` and it equals the current ETag, answer **304** with the same `ETag` and `Cache-Control` headers and **no body**. `If-None-Match` may also hold a list, such as `"a", "b"`, or `*`.
3. **Cache-Control.**
   - HTML pages: `no-cache`. The browser may keep them, but must ask “has it changed?” every time, so visitors always get the newest page.
   - Files under `/assets/`: `public, max-age=31536000, immutable`. Their names contain a fingerprint (`style.3f9c2b.css`): a new version gets a new name, so the old one can be kept for a year without ever asking.

Use `stat()` from `node:fs/promises` to get `size` and `mtimeMs`.

Check with `node --test`. Try it with `node start.js` and the Network panel of DevTools: reload, and the status column shows **304**.
