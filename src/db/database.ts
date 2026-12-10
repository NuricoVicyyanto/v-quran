import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

import {
  insertBookmark,
  insertReadingHistory,
  upsertReadingProgress,
  type Bookmark,
  type LastRead,
} from '@/db/library';

const DATABASE_NAME = 'vquran.db';
const DATABASE_VERSION = 1;
const LEGACY_LIBRARY_KEY = 'vquran.library.v1';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  // WAL improves concurrent read/write performance on native.
  await db.execAsync('PRAGMA journal_mode = WAL;').catch(() => undefined);

  await migrate(db);
  await migrateLegacyLibrary(db);

  return db;
}

async function migrate(db: SQLite.SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS bookmarks (
        surah_id INTEGER NOT NULL,
        ayah_number INTEGER NOT NULL,
        surah_name TEXT NOT NULL,
        arabic TEXT NOT NULL,
        translation TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (surah_id, ayah_number)
      );

      CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at
        ON bookmarks (created_at DESC);

      CREATE TABLE IF NOT EXISTS reading_progress (
        surah_id INTEGER PRIMARY KEY NOT NULL,
        surah_name TEXT NOT NULL,
        ayah_number INTEGER NOT NULL,
        ayah_count INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_reading_progress_updated_at
        ON reading_progress (updated_at DESC);

      CREATE TABLE IF NOT EXISTS reading_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        surah_id INTEGER NOT NULL,
        surah_name TEXT NOT NULL,
        ayah_number INTEGER NOT NULL,
        ayah_count INTEGER NOT NULL,
        read_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_reading_history_read_at
        ON reading_history (read_at DESC);
    `);
    version = 1;
  }

  // Add future migrations here, incrementing DATABASE_VERSION.

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}

/**
 * Moves data from the old AsyncStorage-based library (<= v1.0.0) into SQLite.
 * Safe to run repeatedly: the legacy key is removed after a successful import.
 */
async function migrateLegacyLibrary(db: SQLite.SQLiteDatabase) {
  const raw = await AsyncStorage.getItem(LEGACY_LIBRARY_KEY);
  if (!raw) return;

  try {
    const legacy = JSON.parse(raw) as {
      bookmarks?: Bookmark[];
      lastRead?: LastRead | null;
    };

    await db.withTransactionAsync(async () => {
      for (const bookmark of legacy.bookmarks ?? []) {
        await insertBookmark(db, {
          ...bookmark,
          createdAt: bookmark.createdAt ?? Date.now(),
        });
      }

      if (legacy.lastRead) {
        const lastRead = {
          ...legacy.lastRead,
          updatedAt: legacy.lastRead.updatedAt ?? Date.now(),
        };
        await upsertReadingProgress(db, lastRead);
        await insertReadingHistory(db, lastRead);
      }
    });

    await AsyncStorage.removeItem(LEGACY_LIBRARY_KEY);
  } catch (error) {
    console.warn('Gagal memigrasikan data bacaan lama ke SQLite.', error);
  }
}
