// Finished. A disk in memory that can lose its power. You do not need to change it.
//
// Like a real disk, it keeps what was written before the last sync(). What was written after it is uncertain:
// at the crash, each of these writes is there, or lost, or only half there.
export class PowerFailure extends Error {}

export class Machine {
  #steps; #random;
  constructor({ failAt = Infinity, seed = 1 } = {}) {
    this.#steps = failAt;
    let n = seed * 7919 + 17;
    this.#random = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) % 1000 / 1000; };
    this.disks = {};
    this.steps = 0;
    this.story = [];
  }
  disk(name, safe = Buffer.alloc(0)) { return (this.disks[name] = new MemoryDisk(this, name, safe)); }
  step(what) {
    this.steps++;
    this.story.push(what);
    if (this.steps > this.#steps) throw new PowerFailure('The power has failed.');
  }
  // What is on the disks when somebody turns the computer on again
  afterCrash() {
    return Object.fromEntries(Object.entries(this.disks).map(([name, disk]) => [name, disk.survive(this.#random)]));
  }
}

class MemoryDisk {
  #machine; #name; #safe; #now; #open = [];
  constructor(machine, name, safe) { this.#machine = machine; this.#name = name; this.#safe = Buffer.from(safe); this.#now = Buffer.from(safe); }
  size() { return this.#now.length; }
  read(at, length) { const out = Buffer.alloc(length); if (at < this.#now.length) this.#now.copy(out, 0, at, at + length); return out; }
  write(at, bytes) {
    const change = { at, bytes: Buffer.from(bytes) };
    this.#open.push(change); // it can be half there, even if the power fails right now
    this.#machine.step(`write ${this.#name}`);
    this.#now = apply(this.#now, change);
  }
  truncate(length) {
    const change = { cut: length };
    this.#open.push(change);
    this.#machine.step(`truncate ${this.#name}`);
    this.#now = apply(this.#now, change);
  }
  sync() { this.#machine.step(`sync ${this.#name}`); this.#safe = this.#now; this.#open = []; }
  close() {}
  survive(random) {
    let bytes = this.#safe;
    for (const change of this.#open) {
      const luck = random();
      if (luck < 0.35) continue;
      if (luck < 0.65 && change.bytes) bytes = apply(bytes, { at: change.at, bytes: change.bytes.subarray(0, Math.floor(change.bytes.length * random())) });
      else bytes = apply(bytes, change);
    }
    return bytes;
  }
}

function apply(old, { at, bytes, cut }) {
  if (cut !== undefined) return Buffer.concat([old, Buffer.alloc(Math.max(0, cut - old.length))]).subarray(0, cut);
  const out = Buffer.alloc(Math.max(old.length, at + bytes.length));
  old.copy(out);
  bytes.copy(out, at);
  return out;
}
