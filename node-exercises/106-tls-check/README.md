# 106 · Fix it: a TLS checker that trusts everyone

**check.js** connects to a server with TLS and reports what it found: is the certificate trusted, for which name, which TLS version and cipher. It is meant for a monitoring page that warns you when a site’s certificate is wrong.

It has the most dangerous bug in TLS code: it says **every** server is trusted. To be able to report problems instead of crashing, it connects with `rejectUnauthorized: false`, and then forgets to look at the result. Fix the three bugs:

1. `authorized` must come from the socket (`socket.authorized`), not be `true`.
2. `error` must say why a certificate is not trusted: `socket.authorizationError` (for example `ERR_TLS_CERT_ALTNAME_INVALID` when the name does not match). `null` when it is trusted.
3. Pass the `servername` to `tls.connect`. It is sent in the ClientHello (SNI), so the server knows which site you want, and the certificate is checked against **that** name.

Check with `node --test`. The tests start a TLS server on your own computer with **test-cert.pem** and **test-key.pem**: a self-signed certificate for `localhost`, made only for these tests. Never use a key that has been published, like this one, for anything real.

Then check a real site (this needs the internet):

```
node site.js github.com
```
