// Step 1 · Rows in a page
//
// A page is a Buffer with 4,096 bytes. All numbers in it have 2 bytes: readUInt16LE and writeUInt16LE.
//
//   byte 0   how many slots there are
//   byte 2   where the area of the rows begins (in an empty page: 4096)
//   byte 4   the slots, 4 bytes each: where the row begins, and how long it is
//   …        free space
//   …        the rows. The first one stands at the very end, and the next one in front of it.
//
// A deleted row keeps its slot, with the beginning 0. So the numbers of the other slots never change.
export const PAGE_SIZE = 4096;

// An empty page
export function newPage() {
}

// How many bytes lie between the last slot and the first row
export function freeSpace(page) {
}

// Puts the row (a Buffer) into the page and returns the number of its slot: 0, 1, 2 …
// Returns -1 and changes nothing if there is no room. The new slot needs 4 bytes, too!
export function insertRow(page, bytes) {
}

// A copy of the bytes of the row. null if there is no such slot, or the row was deleted.
export function readRow(page, slot) {
}

// Returns true, or false if there was no such row. The bytes may stay where they are.
export function deleteRow(page, slot) {
}
