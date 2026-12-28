// Step 1 · Rows in a page
export const PAGE_SIZE = 4096;
const HEADER = 4, SLOT = 4;

export function newPage() {
  const page = Buffer.alloc(PAGE_SIZE);
  page.writeUInt16LE(0, 0);
  page.writeUInt16LE(PAGE_SIZE, 2);
  return page;
}

export function freeSpace(page) {
  return page.readUInt16LE(2) - (HEADER + page.readUInt16LE(0) * SLOT);
}

export function insertRow(page, bytes) {
  if (bytes.length + SLOT > freeSpace(page)) return -1;
  const slot = page.readUInt16LE(0), at = page.readUInt16LE(2) - bytes.length;
  page.set(bytes, at);
  page.writeUInt16LE(at, HEADER + slot * SLOT);
  page.writeUInt16LE(bytes.length, HEADER + slot * SLOT + 2);
  page.writeUInt16LE(slot + 1, 0);
  page.writeUInt16LE(at, 2);
  return slot;
}

export function readRow(page, slot) {
  if (slot < 0 || slot >= page.readUInt16LE(0)) return null;
  const at = page.readUInt16LE(HEADER + slot * SLOT);
  if (at === 0) return null;
  return Buffer.from(page.subarray(at, at + page.readUInt16LE(HEADER + slot * SLOT + 2)));
}

export function deleteRow(page, slot) {
  if (readRow(page, slot) === null) return false;
  page.writeUInt16LE(0, HEADER + slot * SLOT);
  return true;
}
