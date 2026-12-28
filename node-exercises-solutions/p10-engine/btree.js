// Step 2 · The B+ tree
export class BTree {
  constructor(nodes, root, max = 100) {
    this.nodes = nodes;
    this.root = root;
    this.max = max;
  }

  static create(nodes, max) {
    return new BTree(nodes, nodes.add({ leaf: true, keys: [], values: [], next: null }), max);
  }

  #leaf(key) {
    let no = this.root, node = this.nodes.read(no);
    while (!node.leaf) {
      no = node.children[place(node, key)];
      node = this.nodes.read(no);
    }
    return { no, node };
  }

  find(key) {
    const { node } = this.#leaf(key);
    return node.values[node.keys.indexOf(key)];
  }

  range(from, to) {
    const found = [];
    let { node } = this.#leaf(from);
    while (true) {
      for (let i = 0; i < node.keys.length; i++) {
        if (node.keys[i] > to) return found;
        if (node.keys[i] >= from) found.push([node.keys[i], node.values[i]]);
      }
      if (node.next === null) return found;
      node = this.nodes.read(node.next);
    }
  }

  insert(key, value) {
    const split = this.#insert(this.root, key, value);
    if (split) this.root = this.nodes.add({ leaf: false, keys: [split.key], children: [this.root, split.no] });
  }

  // Returns null, or { key, no } if the node was split: the signpost and the new node on the right
  #insert(no, key, value) {
    const node = this.nodes.read(no);
    if (node.leaf) {
      const same = node.keys.indexOf(key);
      if (same >= 0) node.values[same] = value;
      else {
        const i = place(node, key);
        node.keys.splice(i, 0, key);
        node.values.splice(i, 0, value);
      }
    } else {
      const i = place(node, key), split = this.#insert(node.children[i], key, value);
      if (!split) return null;
      node.keys.splice(i, 0, split.key);
      node.children.splice(i + 1, 0, split.no);
    }
    if (node.keys.length <= this.max) {
      this.nodes.write(no, node);
      return null;
    }

    const half = Math.floor(node.keys.length / 2);
    let right, up;
    if (node.leaf) {
      right = { leaf: true, keys: node.keys.splice(half), values: node.values.splice(half), next: node.next };
      up = right.keys[0]; // a copy: the key stays in the leaf
    } else {
      right = { leaf: false, keys: node.keys.splice(half + 1), children: node.children.splice(half + 1) };
      up = node.keys.pop(); // it moves up
    }
    const rightNo = this.nodes.add(right);
    if (node.leaf) node.next = rightNo;
    this.nodes.write(no, node);
    return { key: up, no: rightNo };
  }

  remove(key) {
    const { no, node } = this.#leaf(key), i = node.keys.indexOf(key);
    if (i < 0) return false;
    node.keys.splice(i, 1);
    node.values.splice(i, 1);
    this.nodes.write(no, node);
    return true;
  }
}

// How many keys of the node are not larger than this key
function place(node, key) {
  let i = 0;
  while (i < node.keys.length && node.keys[i] <= key) i++;
  return i;
}
