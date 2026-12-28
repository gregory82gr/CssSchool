import { DatabaseSync } from 'node:sqlite';
import { safeQuery } from './safe-query.js';

export const FALLBACK = { canAnswer: false, sql: null, columns: [], rows: [], more: false };

export async function askDatabase(question, { ask, file }) {
  // Your code here
}
