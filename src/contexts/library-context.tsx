import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { getDatabase } from '@/db/database';
import {
  clearLibrary,
  deleteAllBookmarks,
  deleteBookmark,
  getLastRead,
  insertBookmark,
  insertReadingHistory,
  listBookmarks,
  upsertReadingProgress,
  type Bookmark,
  type LastRead,
} from '@/db/library';

export type { Bookmark, LastRead } from '@/db/library';

type LibraryContextValue = {
  hydrated: boolean;
  bookmarks: Bookmark[];
  lastRead: LastRead | null;
  isBookmarked: (surahId: number, ayahNumber: number) => boolean;
  toggleBookmark: (bookmark: Omit<Bookmark, 'createdAt'>) => Promise<boolean>;
  removeBookmark: (surahId: number, ayahNumber: number) => Promise<void>;
  clearBookmarks: () => Promise<void>;
  saveLastRead: (lastRead: Omit<LastRead, 'updatedAt'>) => Promise<void>;
  recordReadingSession: (entry: Omit<LastRead, 'updatedAt'>) => Promise<void>;
  resetLibrary: () => Promise<void>;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [lastRead, setLastRead] = useState<LastRead | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const db = await getDatabase();
        const [storedBookmarks, storedLastRead] = await Promise.all([
          listBookmarks(db),
          getLastRead(db),
        ]);
        if (!active) return;
        setBookmarks(storedBookmarks);
        setLastRead(storedLastRead);
      } catch (error) {
        console.warn('Gagal membuka database bacaan.', error);
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const isBookmarked = useCallback(
    (surahId: number, ayahNumber: number) =>
      bookmarks.some(
        (bookmark) => bookmark.surahId === surahId && bookmark.ayahNumber === ayahNumber,
      ),
    [bookmarks],
  );

  const toggleBookmark = useCallback(
    async (input: Omit<Bookmark, 'createdAt'>) => {
      const exists = bookmarks.some(
        (bookmark) =>
          bookmark.surahId === input.surahId && bookmark.ayahNumber === input.ayahNumber,
      );

      try {
        const db = await getDatabase();

        if (exists) {
          await deleteBookmark(db, input.surahId, input.ayahNumber);
          setBookmarks((current) =>
            current.filter(
              (bookmark) =>
                !(
                  bookmark.surahId === input.surahId &&
                  bookmark.ayahNumber === input.ayahNumber
                ),
            ),
          );
          return false;
        }

        const bookmark: Bookmark = { ...input, createdAt: Date.now() };
        await insertBookmark(db, bookmark);
        setBookmarks((current) => [
          bookmark,
          ...current.filter(
            (item) =>
              !(item.surahId === input.surahId && item.ayahNumber === input.ayahNumber),
          ),
        ]);
        return true;
      } catch (error) {
        console.warn('Gagal memperbarui bookmark.', error);
        return false;
      }
    },
    [bookmarks],
  );

  const removeBookmark = useCallback(async (surahId: number, ayahNumber: number) => {
    try {
      const db = await getDatabase();
      await deleteBookmark(db, surahId, ayahNumber);
      setBookmarks((current) =>
        current.filter(
          (bookmark) =>
            !(bookmark.surahId === surahId && bookmark.ayahNumber === ayahNumber),
        ),
      );
    } catch (error) {
      console.warn('Gagal menghapus bookmark.', error);
    }
  }, []);

  const clearBookmarks = useCallback(async () => {
    try {
      const db = await getDatabase();
      await deleteAllBookmarks(db);
      setBookmarks([]);
    } catch (error) {
      console.warn('Gagal menghapus bookmark.', error);
    }
  }, []);

  const saveLastRead = useCallback(async (input: Omit<LastRead, 'updatedAt'>) => {
    const lastReadEntry: LastRead = { ...input, updatedAt: Date.now() };
    setLastRead(lastReadEntry);

    try {
      const db = await getDatabase();
      await upsertReadingProgress(db, lastReadEntry);
    } catch (error) {
      console.warn('Gagal menyimpan posisi bacaan terakhir.', error);
    }
  }, []);

  const recordReadingSession = useCallback(async (input: Omit<LastRead, 'updatedAt'>) => {
    try {
      const db = await getDatabase();
      await insertReadingHistory(db, { ...input, updatedAt: Date.now() });
    } catch (error) {
      console.warn('Gagal menyimpan riwayat bacaan.', error);
    }
  }, []);

  const resetLibrary = useCallback(async () => {
    try {
      const db = await getDatabase();
      await clearLibrary(db);
      setBookmarks([]);
      setLastRead(null);
    } catch (error) {
      console.warn('Gagal menghapus data bacaan.', error);
    }
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({
      hydrated,
      bookmarks,
      lastRead,
      isBookmarked,
      toggleBookmark,
      removeBookmark,
      clearBookmarks,
      saveLastRead,
      recordReadingSession,
      resetLibrary,
    }),
    [
      hydrated,
      bookmarks,
      lastRead,
      isBookmarked,
      toggleBookmark,
      removeBookmark,
      clearBookmarks,
      saveLastRead,
      recordReadingSession,
      resetLibrary,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used within LibraryProvider');
  return context;
}
