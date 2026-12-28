// Step 2 · The B+ tree
//
// `nodes` keeps the nodes, each one in its own page: read(no) gives a node, write(no, node) stores it,
// and add(node) stores a new one and returns its number. A node is a plain object:
//
//   { leaf: true,  keys: [5, 12], values: ['a', 'b'], next: 7 }      next: the leaf to the right, or null
//   { leaf: false, keys: [18, 30], children: [2, 3, 9] }             always one child more than keys
//
// Below children[0] are the keys smaller than 18, below children[1] those from 18 up to below 30, and so on.
// A node may have at most `max` keys.
export class BTree {
  constructor(nodes, root, max = 100) {
    this.nodes = nodes;
    this.root = root; // the number of the root. It changes when the root is split!
    this.max = max;
  }

  // A new tree: one empty leaf
  static create(nodes, max) {
    return new BTree(nodes, nodes.add({ leaf: true, keys: [], values: [], next: null }), max);
  }

  // The value of this key, or undefined. Go down from the root to the leaf.
  find(key) {
  }

  // All [key, value] with from <= key <= to, in order. Go down once, and then from leaf to leaf with `next`.
  range(from, to) {
  }

  // A key that is there already gets the new value.
  // If a node has more than `max` keys, split it in the middle:
  //   leaf:        the right half becomes a new leaf. A copy of its first key goes up.
  //   inner node:  the middle key goes up, and is in neither half.
  // Nothing may be split, or everything up to the root, which then gets a new root above it.
  insert(key, value) {
  }

  // Take the key out of its leaf. Returns true, or false if it was not there.
  // Do not merge nodes: many real databases leave half-empty pages alone, too.
  remove(key) {
  }
}
