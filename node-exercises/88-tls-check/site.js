// Check a real site: node site.js <name> [port]
import { checkSite } from './check.js';

const [host = 'github.com', port = '443'] = process.argv.slice(2);
const r = await checkSite(host, Number(port));
console.log(r.authorized ? '✔ trusted' : '✖ NOT trusted: ' + r.error);
console.log('protocol:', r.protocol, '· cipher:', r.cipher);
console.log('certificate for:', r.subject, '·', r.names);
console.log('valid until:', r.validTo);
