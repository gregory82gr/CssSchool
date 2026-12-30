// One of the programs in the last test: it tries to sell three single seats
import { DatabaseSync } from 'node:sqlite';
import { book } from './book.js';

const [file, seller] = process.argv.slice(2);
const db = new DatabaseSync(file, { timeout: 10_000 });
let sold = 0;
for (let i = 1; i <= 3; i++) {
  try {
    book(db, { routeId: 12, day: '2027-08-15', name: `Visitor ${seller}-${i}`, email: `v${seller}-${i}@example.com`, seats: 1 });
    sold++;
  } catch (err) {
    if (!/^Only 0 seats are left/.test(err.message)) throw err;
  }
}
db.close();
console.log(sold);
