// Finished. A file, seen as a row of bytes. Only this file talks to the operating system.
import { openSync, closeSync, fstatSync, fsyncSync, ftruncateSync, readSync, writeSync, existsSync } from 'node:fs';

export class Disk {
  #fd;
  constructor(path) { this.#fd = openSync(path, existsSync(path) ? 'r+' : 'w+'); }

  // How many bytes the file has
  size() { return fstatSync(this.#fd).size; }

  // `length` bytes from the position `at`. Behind the end of the file, there are zeros.
  read(at, length) {
    const bytes = Buffer.alloc(length);
    let done = 0;
    while (done < length) {
      const n = readSync(this.#fd, bytes, done, length - done, at + done);
      if (n === 0) break;
      done += n;
    }
    return bytes;
  }

  write(at, bytes) {
    let done = 0;
    while (done < bytes.length) done += writeSync(this.#fd, bytes, done, bytes.length - done, at + done);
  }

  // Cut the file after `length` bytes
  truncate(length) { ftruncateSync(this.#fd, length); }

  // Wait until everything is really on the disk. Before this, a power failure can lose or tear it.
  sync() { fsyncSync(this.#fd); }

  close() { closeSync(this.#fd); }
}
