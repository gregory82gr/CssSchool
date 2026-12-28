// Step 3 · The log
//
// A transaction writes its changed pages into the log first, whole, with their new content, and then the word
// “commit”. If the power fails before the commit is there, the data file has not been touched. If it fails
// afterwards, the log knows all pages, and recovery writes them (again).
//
// The log is a row of records:
//
//   4 bytes   how long the rest after the checksum is
//   4 bytes   the checksum of this rest: crc32(rest)
//   the rest: 1 byte   what it is: 1 = a page, 2 = commit
//             4 bytes  the number of the page. For a commit: how many pages it has
//             …        the 4,096 bytes of the page. For a commit: nothing
//
// Numbers with 4 bytes: readUInt32LE and writeUInt32LE.
import { crc32 } from 'node:zlib';
import { PAGE_SIZE } from './page.js';

// pages is a Map: number → page. Returns one Buffer: a record for each page, and the commit at the end.
export function encodeCommit(pages) {
}

// bytes is the whole log. Returns a Map: number → page, with the newest content of each page,
// but only from transactions whose commit is there.
// Stop at the first record that is cut off or whose checksum is wrong: there the power failed.
export function readLog(bytes) {
}

// Both are a Disk, see disk.js. Writes all pages of readLog into the data file, waits for the disk (sync),
// and only then makes the log empty (truncate, sync). Returns how many pages it has written.
export function recover(data, log) {
}
