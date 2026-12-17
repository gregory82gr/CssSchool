// Try it: node get.js http://example.com/
import { rawGet } from './raw.js';

const res = await rawGet(process.argv[2] || 'http://example.com/');
console.log(res.status, res.statusText);
console.log(res.headers);
console.log(res.body.slice(0, 300));
