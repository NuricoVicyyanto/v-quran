import type { SQLiteDatabase } from 'expo-sqlite';

export type Bookmark = {
  surahId: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  translation: string;
  createdAt: number;
};

export type LastRead = {
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahCount: number;
  updatedAt: number;
};

export type ReadingHistoryEntry = LastRead & {
  id: number;
  readAt: number;
};

type BookmarkRow = {
  surah_id: number;
  surah_name: string;
  ayah_number: number;
  arabic: string;
  translation: string;
  created_at: number;
};

type ProgressRow = {
  surah_id: number;
  surah_name: string;
  ayah_number: number;
  ayah_count: number;
  updated_at: number;
};

type HistoryRow = ProgressRow & {
  id: number;
  read_at: number;
};

const mapBookmark = (row: BookmarkRow): Bookmark => ({
  surahId: row.surah_id,
  surahName: row.surah_name,
  ayahNumber: row.ayah_number,
  arabic: row.arabic,
  translation: row.translation,
  createdAt: row.created_at,
});

const mapLastRead = (row: ProgressRow): LastRead => ({
  surahId: row.surah_id,
  surahName: row.surah_name,
  ayahNumber: row.ayah_number,
  ayahCount: row.ayah_count,
  updatedAt: row.updated_at,
});

export async function listBookmarks(db: SQLiteDatabase): Promise<Bookmark[]> {
  const rows = await db.getAllAsync<BookmarkRow>(
    `SELECT surah_id, surah_name, ayah_number, arabic, translation, created_at
     FROM bookmarks
     ORDER BY created_at DESC`,
  );
  return rows.map(mapBookmark);
}

export async function getLastRead(db: SQLiteDatabase): Promise<LastRead | null> {
  const row = await db.getFirstAsync<ProgressRow>(
    `SELECT surah_id, surah_name, ayah_number, ayah_count, updated_at
     FROM reading_progress
     ORDER BY updated_at DESC
     LIMIT 1`,
  );
  return row ? mapLastRead(row) : null;
}

export async function listReadingProgress(db: SQLiteDatabase): Promise<LastRead[]> {
  const rows = await db.getAllAsync<ProgressRow>(
    `SELECT surah_id, surah_name, ayah_number, ayah_count, updated_at
     FROM reading_progress`,
  );
  return rows.map(mapLastRead);
}

export async function listReadingHistory(
  db: SQLiteDatabase,
  limit = 100,
): Promise<ReadingHistoryEntry[]> {
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT id, surah_id, surah_name, ayah_number, ayah_count,
            read_at AS updated_at, read_at
     FROM reading_history
     ORDER BY read_at DESC, id DESC
     LIMIT ?`,
    limit,
  );

  return rows.map((row) => ({
    ...mapLastRead(row),
    id: row.id,
    readAt: row.read_at,
  }));
}

export async function insertBookmark(db: SQLiteDatabase, bookmark: Bookmark) {
  await db.runAsync(
    `INSERT OR IGNORE INTO bookmarks
       (surah_id, ayah_number, surah_name, arabic, translation, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    bookmark.surahId,
    bookmark.ayahNumber,
    bookmark.surahName,
    bookmark.arabic,
    bookmark.translation,
    bookmark.createdAt,
  );
}

export async function deleteBookmark(db: SQLiteDatabase, surahId: number, ayahNumber: number) {
  await db.runAsync(
    'DELETE FROM bookmarks WHERE surah_id = ? AND ayah_number = ?',
    surahId,
    ayahNumber,
  );
}

export async function deleteAllBookmarks(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM bookmarks');
}

export async function deleteBookmarks(
  db: SQLiteDatabase,
  items: { surahId: number; ayahNumber: number }[],
) {
  if (!items.length) return;

  await db.withTransactionAsync(async () => {
    for (const item of items) {
      await db.runAsync(
        'DELETE FROM bookmarks WHERE surah_id = ? AND ayah_number = ?',
        item.surahId,
        item.ayahNumber,
      );
    }
  });
}

export async function upsertReadingProgress(db: SQLiteDatabase, progress: LastRead) {
  await db.runAsync(
    `INSERT INTO reading_progress (surah_id, surah_name, ayah_number, ayah_count, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(surah_id) DO UPDATE SET
       surah_name = excluded.surah_name,
       ayah_number = excluded.ayah_number,
       ayah_count = excluded.ayah_count,
       updated_at = excluded.updated_at`,
    progress.surahId,
    progress.surahName,
    progress.ayahNumber,
    progress.ayahCount,
    progress.updatedAt,
  );
}

export async function insertReadingHistory(
  db: SQLiteDatabase,
  entry: LastRead,
  maxRows = 1000,
) {
  await db.runAsync(
    `INSERT INTO reading_history (surah_id, surah_name, ayah_number, ayah_count, read_at)
     VALUES (?, ?, ?, ?, ?)`,
    entry.surahId,
    entry.surahName,
    entry.ayahNumber,
    entry.ayahCount,
    Date.now(),
  );

  await db.runAsync(
    `DELETE FROM reading_history
     WHERE id NOT IN (
       SELECT id FROM reading_history ORDER BY read_at DESC, id DESC LIMIT ?
     )`,
    maxRows,
  );
}

export async function clearLibrary(db: SQLiteDatabase) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM bookmarks');
    await db.runAsync('DELETE FROM reading_progress');
    await db.runAsync('DELETE FROM reading_history');
  });
}
