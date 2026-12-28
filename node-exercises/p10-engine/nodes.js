// Finished. Stores a small object, such as a node of the tree, as JSON in one page.
// The first two bytes say how long the text is. Real databases pack their nodes much tighter.
import { PAGE_SIZE } from './page.js';

export class Nodes {
  constructor(pages) { this.pages = pages; }

  read(no) {
    const page = this.pages.read(no);
    return JSON.parse(page.toString('utf8', 2, 2 + page.readUInt16LE(0)));
  }
  write(no, node) { this.pages.write(no, toPage(node)); }
  add(node) { return this.pages.add(toPage(node)); }
}

function toPage(node) {
  const text = Buffer.from(JSON.stringify(node)), page = Buffer.alloc(PAGE_SIZE);
  if (text.length > PAGE_SIZE - 2) throw new Error('This node is too large for a page.');
  page.writeUInt16LE(text.length, 0);
  text.copy(page, 2);
  return page;
}
