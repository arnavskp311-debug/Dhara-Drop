import BetterSqlite3 from 'better-sqlite3';
import LibsqlDatabase from 'libsql';
import { config } from '../config.js';
import fs from 'fs';
import path from 'path';

export const isTursoActive =
  process.env.NODE_ENV !== 'test' &&
  Boolean(config.tursoDatabaseUrl) &&
  (config.tursoDatabaseUrl.startsWith('libsql://') ||
    config.tursoDatabaseUrl.startsWith('https://') ||
    config.tursoDatabaseUrl.startsWith('http://'));

function createDatabase(): BetterSqlite3.Database {
  if (isTursoActive) {
    const tursoDb = new LibsqlDatabase(config.tursoDatabaseUrl, {
      authToken: config.tursoAuthToken || undefined
    } as any);
    try {
      tursoDb.pragma('foreign_keys = ON');
    } catch {
      // Remote libSQL servers enforce pragmas server-side
    }
    console.log('[Database] Connected to Turso Cloud (libSQL)');
    return tursoDb as unknown as BetterSqlite3.Database;
  }

  // Local SQLite fallback (used for automated tests or local dev without Turso credentials)
  const dbDir = path.dirname(config.dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const localDb = new BetterSqlite3(config.dbPath);
  localDb.pragma('journal_mode = WAL');
  localDb.pragma('foreign_keys = ON');
  localDb.pragma('synchronous = NORMAL');
  localDb.pragma('busy_timeout = 5000');
  return localDb;
}

export const db: BetterSqlite3.Database = createDatabase();

export function getDatabase() {
  return db;
}
