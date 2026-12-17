// The address of the API. On your computer it runs on localhost;
// online, it runs on the host.
const ONLINE_API = 'https://kaiki-api.onrender.com';

// Bug 3: this always gives the local address, so the page online calls
// http://localhost:3000, on the visitor's own computer! Give back
// 'http://localhost:3000' for the hostnames localhost and 127.0.0.1,
// and ONLINE_API for every other hostname.
export function apiBase(hostname) {
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:3000';
  return ONLINE_API;
}

export const API = apiBase(location.hostname);
