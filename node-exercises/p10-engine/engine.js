// Step 4 · The engine
//
//   const db = new Database(new Disk('ferries.db'), new Disk('ferries.log'));
//   db.transaction((table) => {
//     table.put({ id: 1, to: 'Naxos', price: 39 });
//     table.get(1);           // { id: 1, to: 'Naxos', price: 39 }
//   });
//
// Page 0 holds { last, root } as JSON: the page into which new rows go, and the root of the tree.
// A row is stored as JSON text in a page of step 1. The tree has the id as its key,
// and as its value the address of the row: [number of the page, slot].
import { PAGE_SIZE, newPage, insertRow, readRow, deleteRow } from './page.js';
import { Changes } from './changes.js';
import { Nodes } from './nodes.js';
import { BTree } from './btree.js';
import { encodeCommit, recover } from './log.js';

export class Database {
  #data; #log;

  // First bring the file into order. db.repaired says how many pages recovery has written.
  constructor(data, log) {
    this.#data = data;
    this.#log = log;
  }

  // Calls work(table) and returns its result. If work throws an error, nothing is written, and the error goes on.
  // Otherwise the changed pages are committed. If there are none, nothing is written at all.
  transaction(work) {
    const changes = new Changes(this.#data);
    const table = new Table(changes, this.#data.size() === 0);
  }

  // pages is a Map: number → page. Think about the order, and about each sync:
  // the log, then the data file, then an empty log.
  #commit(pages) {
  }
}

class Table {
  // isNew: the file is still empty. Make page 0, the first page for rows, and an empty tree.
  // Otherwise read page 0.
  constructor(pages, isNew) {
    this.pages = pages;
    this.nodes = new Nodes(pages);
  }

  // If `last` or the root has changed, write page 0 again
  save() {
  }

  // The row with this id, or undefined
  get(id) {
  }

  // All rows with from <= id <= to, in the order of the id
  range(from, to) {
  }

  // Insert the row, or replace the one with the same id.
  // An id that is no whole number, and a row that does not fit into an empty page, are an error.
  put(row) {
  }

  // Returns true, or false if there was no such row
  remove(id) {
  }
}
