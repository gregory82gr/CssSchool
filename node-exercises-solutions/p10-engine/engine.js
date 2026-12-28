// Step 4 · The engine
import { PAGE_SIZE, newPage, insertRow, readRow, deleteRow } from './page.js';
import { Changes } from './changes.js';
import { Nodes } from './nodes.js';
import { BTree } from './btree.js';
import { encodeCommit, recover } from './log.js';

export class Database {
  #data; #log;

  constructor(data, log) {
    this.#data = data;
    this.#log = log;
    this.repaired = recover(data, log);
  }

  transaction(work) {
    const changes = new Changes(this.#data), table = new Table(changes, this.#data.size() === 0);
    const result = work(table);
    table.save();
    if (changes.pages.size > 0) this.#commit(changes.pages);
    return result;
  }

  #commit(pages) {
    this.#log.write(0, encodeCommit(pages));
    this.#log.sync();
    for (const [no, page] of pages) this.#data.write(no * PAGE_SIZE, page);
    this.#data.sync();
    this.#log.truncate(0);
    this.#log.sync();
  }
}

class Table {
  constructor(pages, isNew) {
    this.pages = pages;
    this.nodes = new Nodes(pages);
    if (isNew) {
      this.nodes.add({});
      this.last = pages.add(newPage());
      this.tree = BTree.create(this.nodes);
    } else {
      const info = this.nodes.read(0);
      this.last = info.last;
      this.tree = new BTree(this.nodes, info.root);
    }
    this.before = isNew ? '' : this.#info();
  }

  #info() { return JSON.stringify({ last: this.last, root: this.tree.root }); }
  save() { if (this.#info() !== this.before) this.nodes.write(0, JSON.parse(this.#info())); }

  #row([no, slot]) { return JSON.parse(readRow(this.pages.read(no), slot).toString()); }

  get(id) {
    const address = this.tree.find(id);
    return address ? this.#row(address) : undefined;
  }

  range(from, to) { return this.tree.range(from, to).map(([, address]) => this.#row(address)); }

  put(row) {
    if (!Number.isSafeInteger(row.id)) throw new Error('A row needs an id that is a whole number.');
    const bytes = Buffer.from(JSON.stringify(row));
    let slot = insertRow(newPage(), bytes);
    if (slot < 0) throw new Error('This row is too large for a page.');
    this.remove(row.id);
    const page = this.pages.read(this.last);
    slot = insertRow(page, bytes);
    if (slot >= 0) this.pages.write(this.last, page);
    else {
      const fresh = newPage();
      slot = insertRow(fresh, bytes);
      this.last = this.pages.add(fresh);
    }
    this.tree.insert(row.id, [this.last, slot]);
  }

  remove(id) {
    const address = this.tree.find(id);
    if (!address) return false;
    const [no, slot] = address, page = this.pages.read(no);
    deleteRow(page, slot);
    this.pages.write(no, page);
    return this.tree.remove(id);
  }
}
