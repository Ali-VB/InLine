import { Book } from '../types';

const DB_NAME = 'inline_philosophy_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_books';
const LEGACY_STORAGE_KEY_BOOKS = 'falsafa_custom_books_v2';

function openBooksDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function loadCustomBooksFromDb(): Promise<Book[]> {
  let legacyBooks: Book[] = [];
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY_BOOKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) legacyBooks = parsed;
    }
  } catch (e) {
    console.warn('Legacy localStorage book read note:', e);
  }

  try {
    const db = await openBooksDb();
    const dbBooks: Book[] = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as Book[]) || []);
      req.onerror = () => reject(req.error);
    });

    // One-time migration from legacy localStorage if IndexedDB is empty
    if (dbBooks.length === 0 && legacyBooks.length > 0) {
      await saveCustomBooksToDb(legacyBooks);
      try {
        localStorage.removeItem(LEGACY_STORAGE_KEY_BOOKS);
      } catch {
        // ignore
      }
      return legacyBooks;
    }

    return dbBooks;
  } catch (e) {
    console.warn('IndexedDB load fallback note:', e);
    return legacyBooks;
  }
}

export async function saveCustomBooksToDb(customBooks: Book[]): Promise<void> {
  try {
    const db = await openBooksDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const clearReq = store.clear();
      clearReq.onerror = () => reject(clearReq.error);
      clearReq.onsuccess = () => {
        for (const book of customBooks) {
          store.put(book);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('IndexedDB save note:', e);
    // Fallback to localStorage only if small enough
    try {
      localStorage.setItem(LEGACY_STORAGE_KEY_BOOKS, JSON.stringify(customBooks));
    } catch {
      // ignore quota error
    }
  }
}
