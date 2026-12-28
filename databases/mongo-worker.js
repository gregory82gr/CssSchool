/* Runs commands in the way of the MongoDB shell on a few documents, with mingo (vendor/mingo.min.js).
   In a worker, so that a loop without an end can be stopped and the page stays untouched.
   Message in: { code, data: { name: [documents] }, probe }. Out: { value, text, prints, probe } or { error } */
importScripts('../vendor/mingo.min.js');

let made = 0;
class ObjectId {
  constructor(hex) { this.hex = hex || `${(0x68000000 + ++made).toString(16)}a1b2c3d4e5${(made + 0x100000).toString(16)}`; }
  toString() { return this.hex; }
  toJSON() { return { $oid: this.hex }; }
}
const fail = (msg) => { throw new Error(msg); };
const plain = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
const query = (q, name) => { if (q !== undefined && !plain(q)) fail(`${name}: the filter must be an object, for example { to: 'Naxos' }.`); return q || {}; };

/* As in MongoDB, chosen fields come in the order of the document. The library changes it */
function inOrder(docs, out) {
  const place = new Map(['_id', ...docs.flatMap((d) => Object.keys(d))].map((k, i) => [k, i]).reverse()), at = (k) => place.get(k) ?? Infinity;
  return out.map((d) => (plain(d) ? Object.fromEntries(Object.entries(d).sort(([a], [b]) => (at(a) === at(b) ? 0 : at(a) - at(b)))) : d));
}

class Cursor {
  constructor(docs, filter, projection) { this.docs = docs; this.make = () => mingo.find(docs, filter, projection || {}); this.steps = {}; }
  sort(v) { this.steps.sort = v; return this; }
  limit(v) { this.steps.limit = v; return this; }
  skip(v) { this.steps.skip = v; return this; }
  pretty() { return this; }
  /* As in MongoDB: sort first, then skip, then limit, in whatever order they are written */
  toArray() { let c = this.make(); for (const k of ['sort', 'skip', 'limit']) if (k in this.steps) c = c[k](this.steps[k]); return inOrder(this.docs, c.all()); }
  count() { return this.toArray().length; }
  forEach(f) { this.toArray().forEach(f); }
  map(f) { return this.toArray().map(f); }
}

let all;
class Collection {
  #docs; #name;
  constructor(name, docs) { this.#name = name; this.#docs = docs; }
  find(q, p) { return new Cursor(this.#docs, query(q, 'find'), p); }
  findOne(q, p) { return this.find(q, p).limit(1).toArray()[0] ?? null; }
  countDocuments(q) { return this.find(q).toArray().length; }
  distinct(path, q) { return this.aggregate([{ $match: query(q, 'distinct') }, { $unwind: `$${path}` }, { $group: { _id: `$${path}` } }, { $sort: { _id: 1 } }]).map((d) => d._id); }
  aggregate(stages) {
    if (!Array.isArray(stages)) fail('aggregate needs an array of stages: [ { $match: … }, { $group: … } ].');
    const out = mingo.aggregate(this.#docs, stages, { collectionResolver: (n) => all[n] || [] });
    return stages.some((s) => plain(s) && s.$group) ? out : inOrder(this.#docs, out);
  }
  #add(d) {
    if (!plain(d)) fail('A document is an object: { … }.');
    const { _id: id = new ObjectId(), ...rest } = d;
    if (this.#docs.some((x) => String(x._id) === String(id))) fail(`E11000 duplicate key error: there is already a document with _id ${show(id)} in ${this.#name}.`);
    this.#docs.push({ _id: id, ...structuredClone(rest) });
    return id;
  }
  insertOne(d) { return { acknowledged: true, insertedId: this.#add(d) }; }
  insertMany(list) {
    if (!Array.isArray(list)) fail('insertMany needs an array of documents.');
    return { acknowledged: true, insertedIds: list.map((d) => this.#add(d)) };
  }
  #update(name, q, change, options) {
    if (options && options.upsert) fail('This page does not know upsert.');
    if (!plain(change)) fail(`${name} needs a filter and a change: ${name}({ … }, { $set: { … } }).`);
    if (!Object.keys(change).every((k) => k.startsWith('$'))) fail('Update document requires atomic operators, such as $set.');
    const r = mingo[name](this.#docs, query(q, name), change, options && options.arrayFilters);
    return { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount };
  }
  updateOne(q, c, o) { return this.#update('updateOne', q, c, o); }
  updateMany(q, c, o) { return this.#update('updateMany', q, c, o); }
  #drop(q, name, most) {
    if (!plain(q)) fail(`${name} needs a filter. An empty one, {}, means all documents.`);
    const t = new mingo.Query(q), hits = this.#docs.filter((d) => t.test(d)).slice(0, most), keep = this.#docs.filter((d) => !hits.includes(d));
    this.#docs.length = 0; this.#docs.push(...keep);
    return { acknowledged: true, deletedCount: hits.length };
  }
  deleteOne(q) { return this.#drop(q, 'deleteOne', 1); }
  deleteMany(q) { return this.#drop(q, 'deleteMany', Infinity); }
}

/* Print like the shell */
function show(v, pad = '') {
  if (v === undefined) return 'undefined';
  if (v instanceof ObjectId) return `ObjectId('${v}')`;
  if (v instanceof Date) return `ISODate('${v.toISOString()}')`;
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (v === null || typeof v !== 'object') return String(v);
  const list = Array.isArray(v);
  const parts = list ? v.map((x) => show(x, `${pad}  `)) : Object.entries(v).sort(([a], [b]) => (b === '_id') - (a === '_id')).map(([k, x]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: ${show(x, `${pad}  `)}`);
  const [open, close] = list ? ['[', ']'] : ['{', '}'];
  if (!parts.length) return open + close;
  const line = `${open} ${parts.join(', ')} ${close}`;
  if (line.length + pad.length <= 56 && !line.includes('\n')) return line;
  return `${open}\n${parts.map((p) => `${pad}  ${p}`).join(',\n')}\n${pad}${close}`;
}
const finish = (v) => (v instanceof Cursor ? v.toArray() : v instanceof Collection ? undefined : v);

onmessage = ({ data: m }) => {
  const prints = [], cols = new Map();
  all = m.data;
  self.db = new Proxy({}, { get(_, name) {
    if (typeof name !== 'string') return undefined;
    if (name === 'getCollectionNames') return () => Object.keys(all);
    if (!cols.has(name)) cols.set(name, new Collection(name, all[name] || (all[name] = [])));
    return cols.get(name);
  } });
  self.ObjectId = ObjectId;
  self.ISODate = (s) => new Date(s);
  self.print = (...a) => { prints.push(a.map((x) => (typeof x === 'string' ? x : show(finish(x)))).join(' ')); };
  self.console = { log: self.print };
  try {
    const value = finish((0, eval)(m.code));
    const out = { value: JSON.stringify(value ?? null), text: value === undefined ? '' : show(value), prints, count: Array.isArray(value) ? value.length : null };
    if (m.probe) out.probe = JSON.stringify(finish((0, eval)(m.probe)) ?? null);
    postMessage(out);
  } catch (e) { postMessage({ error: e.name === 'SyntaxError' ? `SyntaxError: ${e.message}` : e.message, prints }); }
};
