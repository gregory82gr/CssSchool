// Finished. The pages of one transaction. Reading looks at the changes first, and then at the file.
// Writing changes only the memory. Nothing goes to the disk here: that is your job in step 4.
import { PAGE_SIZE } from './page.js';

export class Changes {
  #data; #count;
  pages = new Map(); // number of the page → its new bytes
  reads = 0;         // how many pages this transaction has asked for

  constructor(data) {
    this.#data = data;
    this.#count = Math.ceil(data.size() / PAGE_SIZE);
  }

  // Always a copy, so that you can change it without changing anything else
  read(no) {
    this.reads++;
    if (no < 0 || no >= this.#count) throw new Error(`There is no page ${no}.`);
    return this.pages.has(no) ? Buffer.from(this.pages.get(no)) : this.#data.read(no * PAGE_SIZE, PAGE_SIZE);
  }

  write(no, page) {
    if (page.length !== PAGE_SIZE) throw new Error(`A page has ${PAGE_SIZE} bytes, and not ${page.length}.`);
    if (no < 0 || no >= this.#count) throw new Error(`There is no page ${no}.`);
    this.pages.set(no, Buffer.from(page));
  }

  // A new page at the end. Returns its number.
  add(page) {
    this.#count++;
    this.write(this.#count - 1, page);
    return this.#count - 1;
  }
}
