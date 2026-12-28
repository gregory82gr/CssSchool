// Step 3 · The log
import { crc32 } from 'node:zlib';
import { PAGE_SIZE } from './page.js';

const PAGE = 1, COMMIT = 2;

function record(type, no, body = Buffer.alloc(0)) {
  const bytes = Buffer.alloc(13 + body.length);
  bytes.writeUInt32LE(5 + body.length, 0);
  bytes[8] = type;
  bytes.writeUInt32LE(no, 9);
  body.copy(bytes, 13);
  bytes.writeUInt32LE(crc32(bytes.subarray(8)), 4);
  return bytes;
}

export function encodeCommit(pages) {
  return Buffer.concat([...[...pages].map(([no, page]) => record(PAGE, no, page)), record(COMMIT, pages.size)]);
}

export function readLog(bytes) {
  const done = new Map();
  let open = new Map(), at = 0;
  while (at + 13 <= bytes.length) {
    const length = bytes.readUInt32LE(at), end = at + 8 + length;
    if (length < 5 || end > bytes.length) break;
    if (crc32(bytes.subarray(at + 8, end)) !== bytes.readUInt32LE(at + 4)) break;
    if (bytes[at + 8] === PAGE) open.set(bytes.readUInt32LE(at + 9), Buffer.from(bytes.subarray(at + 13, end)));
    else {
      for (const [no, page] of open) done.set(no, page);
      open = new Map();
    }
    at = end;
  }
  return done;
}

export function recover(data, log) {
  const pages = readLog(log.read(0, log.size()));
  for (const [no, page] of pages) data.write(no * PAGE_SIZE, page);
  if (pages.size) data.sync();
  if (log.size()) {
    log.truncate(0);
    log.sync();
  }
  return pages.size;
}
