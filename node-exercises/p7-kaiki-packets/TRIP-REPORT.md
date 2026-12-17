# Trip report: one visit to my page

Page: https://
Date and place (home Wi-Fi, mobile data, …):

## 1. The name
- What `npm run trace` gave as the address:
- IPv4 or IPv6? Whose network is it (a CDN, a cloud host)?
- How long did DNS take the first time, and the second time? Why the difference?

## 2. The road
- `traceroute` (macOS, Linux) or `tracert` (Windows) to the address: how many hops?
- Which hop is your home router, and where does your provider’s network end?

## 3. The connection
- TCP and TLS times from the trace. About how many round trips is that?
- TLS version and ALPN from the trace. What does DevTools show in its Protocol column (h2, h3)?

## 4. The answer
- Status code, `Content-Type`, `Cache-Control`, `ETag`, `Age` from the trace or `curl -I`.
- How long did the server think (wait), and how long did the download take?

## 5. The second visit
- Reload the page with DevTools open. Which files come from the memory cache, the disk cache, the service worker, or a 304?
- What would change for a visitor on the other side of the world?

## 6. One sentence
What I now understand about the trip of a page that I did not before:
