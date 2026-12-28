import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BTree } from './btree.js';

// Nodes in memory. Copies, so that a change without write() is lost, as on a real disk.
function memory() {
  const list = [];
  return {
    list, reads: 0,
    read(no) { this.reads++; assert.ok(no in list, `There is no node ${no}.`); return JSON.parse(list[no]); },
    write(no, node) { assert.ok(no in list, `There is no node ${no}. For a new one, use add().`); list[no] = JSON.stringify(node); },
    add(node) { return list.push(JSON.stringify(node)) - 1; },
  };
}

// Is it really a B+ tree?
function check(tree, { half = true } = {}) {
  const leaves = [], depths = new Set();
  (function down(no, low, high, depth) {
    const node = tree.nodes.read(no), root = no === tree.root;
    assert.ok(node.keys.length <= tree.max, `A node has ${node.keys.length} keys, and only ${tree.max} are allowed.`);
    if (half && !root) assert.ok(node.keys.length >= Math.floor(tree.max / 2), 'A node is less than half full after a split.');
    node.keys.forEach((k, i) => {
      assert.ok(i === 0 || node.keys[i - 1] < k, 'The keys of a node must be sorted, and each one only once.');
      assert.ok(k >= low && k < high, `The key ${k} stands on the wrong side of a signpost.`);
    });
    if (node.leaf) {
      assert.equal(node.values.length, node.keys.length);
      leaves.push([no, node.next]);
      depths.add(depth);
    } else {
      assert.equal(node.children.length, node.keys.length + 1, 'An inner node has one child more than keys.');
      node.children.forEach((child, i) => down(child, node.keys[i - 1] ?? low, node.keys[i] ?? high, depth + 1));
    }
  })(tree.root, -Infinity, Infinity, 1);
  assert.equal(depths.size, 1, 'All leaves must be on the same level.');
  leaves.forEach(([, next], i) => assert.equal(next, leaves[i + 1]?.[0] ?? null, 'next must point to the leaf on the right.'));
}
const grow = (keys, max) => { const tree = BTree.create(memory(), max); for (const k of keys) { tree.insert(k, `v${k}`); check(tree); } return tree; };

test('one leaf: insert in any order, and find', () => {
  const tree = grow([30, 10, 20], 4);
  assert.equal(tree.find(20), 'v20');
  assert.equal(tree.find(15), undefined);
  assert.equal(BTree.create(memory(), 4).find(1), undefined);
});

test('the first split', () => {
  const tree = grow([10, 20, 30, 40, 50], 4);
  const root = tree.nodes.read(tree.root);
  assert.equal(root.leaf, false, 'The root is now an inner node.');
  assert.deepEqual(root.keys, [30], 'A copy of the first key on the right goes up.');
  for (const k of [10, 20, 30, 40, 50]) assert.equal(tree.find(k), `v${k}`);
});

test('200 keys, forwards, backwards and mixed', () => {
  const up = Array.from({ length: 200 }, (_, i) => i);
  for (const keys of [up, up.toReversed(), up.map((k) => (k * 73) % 200)]) {
    for (const max of [3, 4, 7]) {
      const tree = grow(keys, max);
      for (const k of up) assert.equal(tree.find(k), `v${k}`, `The key ${k} is lost.`);
      assert.equal(tree.find(200), undefined);
    }
  }
});

test('the same key again replaces the value', () => {
  const tree = grow([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
  tree.insert(5, 'new');
  check(tree);
  assert.equal(tree.find(5), 'new');
  assert.equal(tree.range(-Infinity, Infinity).length, 9);
});

test('range walks from leaf to leaf', () => {
  const tree = grow(Array.from({ length: 300 }, (_, i) => i * 2), 10);
  assert.deepEqual(tree.range(99, 105), [[100, 'v100'], [102, 'v102'], [104, 'v104']]);
  assert.deepEqual(tree.range(10, 10), [[10, 'v10']], 'Both ends belong to the range.');
  assert.deepEqual(tree.range(601, 900), []);
  assert.equal(tree.range(-5, 9999).length, 300);
  tree.nodes.reads = 0;
  tree.range(100, 104);
  assert.ok(tree.nodes.reads <= 5, `${tree.nodes.reads} nodes were read for three keys. Go down once, and then only to the right.`);
});

test('find reads one node on each level', () => {
  const tree = grow(Array.from({ length: 500 }, (_, i) => i), 10);
  tree.nodes.reads = 0;
  tree.find(250);
  assert.ok(tree.nodes.reads <= 4, `${tree.nodes.reads} nodes were read.`);
});

test('remove', () => {
  const tree = grow(Array.from({ length: 60 }, (_, i) => i), 4);
  assert.equal(tree.remove(99), false);
  for (let k = 0; k < 60; k += 3) assert.equal(tree.remove(k), true);
  check(tree, { half: false });
  assert.equal(tree.find(30), undefined);
  assert.equal(tree.find(31), 'v31');
  assert.equal(tree.range(0, 59).length, 40);
  for (let k = 0; k < 60; k++) tree.remove(k);
  assert.deepEqual(tree.range(0, 59), [], 'Empty leaves are allowed, and range must go over them.');
  tree.insert(7, 'back');
  assert.equal(tree.find(7), 'back');
});
