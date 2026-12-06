import { ContextualLookupResult, PhilosophicalTerm } from '../types';

const CACHE_DB_NAME = 'inline_philosophy_cache_db';
const CACHE_DB_VERSION = 1;
const STORE_LOOKUPS = 'contextual_lookups';
const STORE_TERMS = 'term_definitions';
const STORE_AUDIO = 'audio_clips';
const STORE_TRANSLATIONS = 'paragraph_translations';

const MAX_LOOKUP_ENTRIES = 400;
const MAX_TERM_ENTRIES = 400;
const MAX_AUDIO_ENTRIES = 50;
const MAX_TRANSLATION_ENTRIES = 800;

interface CachedEntry<T> {
  key: string;
  value: T;
  updatedAt: number;
}

export interface CachedParagraphTranslation {
  scholarlyFa: string;
  literalFa: string;
  keyTerms?: string[];
  keyTermDetails?: Array<{ term: string; fa: string; contextNote?: string }>;
  coreIdeaFa?: string;
}

interface CachedAudioRecord {
  key: string;
  mimeType: string;
  data: ArrayBuffer;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openCacheDb(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = window.indexedDB.open(CACHE_DB_NAME, CACHE_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_LOOKUPS)) {
          const s = db.createObjectStore(STORE_LOOKUPS, { keyPath: 'key' });
          s.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_TERMS)) {
          const s = db.createObjectStore(STORE_TERMS, { keyPath: 'key' });
          s.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_AUDIO)) {
          const s = db.createObjectStore(STORE_AUDIO, { keyPath: 'key' });
          s.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_TRANSLATIONS)) {
          const s = db.createObjectStore(STORE_TRANSLATIONS, { keyPath: 'key' });
          s.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Failed to open cache database'));
      };
    });
  }
  return dbPromise;
}

async function getEntry<T>(storeName: string, key: string): Promise<T | null> {
  try {
    const db = await openCacheDb();
    return await new Promise<T | null>((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => {
        const record = req.result as CachedEntry<T> | undefined;
        resolve(record ? record.value : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function pruneOldestIfNeeded(db: IDBDatabase, storeName: string, maxEntries: number): Promise<void> {
  try {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const countReq = store.count();
    countReq.onsuccess = () => {
      const excess = countReq.result - maxEntries;
      if (excess <= 0) return;
      const index = store.index('updatedAt');
      let removed = 0;
      const cursorReq = index.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor && removed < excess) {
          cursor.delete();
          removed++;
          cursor.continue();
        }
      };
    };
  } catch {
    // Non-fatal cache pruning error
  }
}

async function putEntry<T>(
  storeName: string,
  key: string,
  value: T,
  maxEntries: number
): Promise<void> {
  try {
    const db = await openCacheDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put({
        key,
        value,
        updatedAt: Date.now(),
      } satisfies CachedEntry<T>);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    void pruneOldestIfNeeded(db, storeName, maxEntries);
  } catch {
    // Ignore cache write failure
  }
}

export function getCachedLookup(key: string): Promise<ContextualLookupResult | null> {
  return getEntry<ContextualLookupResult>(STORE_LOOKUPS, key);
}

export function saveCachedLookup(key: string, value: ContextualLookupResult): Promise<void> {
  return putEntry(STORE_LOOKUPS, key, value, MAX_LOOKUP_ENTRIES);
}

export function getCachedTerm(key: string): Promise<PhilosophicalTerm | null> {
  return getEntry<PhilosophicalTerm>(STORE_TERMS, key);
}

export function saveCachedTerm(key: string, value: PhilosophicalTerm): Promise<void> {
  return putEntry(STORE_TERMS, key, value, MAX_TERM_ENTRIES);
}

export function getCachedParagraphTranslation(
  key: string
): Promise<CachedParagraphTranslation | null> {
  return getEntry<CachedParagraphTranslation>(STORE_TRANSLATIONS, key);
}

export function saveCachedParagraphTranslation(
  key: string,
  value: CachedParagraphTranslation
): Promise<void> {
  return putEntry(STORE_TRANSLATIONS, key, value, MAX_TRANSLATION_ENTRIES);
}

export async function getCachedAudioBlob(key: string): Promise<Blob | null> {
  try {
    const db = await openCacheDb();
    return await new Promise<Blob | null>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).get(key);
      req.onsuccess = () => {
        const record = req.result as CachedAudioRecord | undefined;
        if (!record || !record.data) {
          resolve(null);
          return;
        }
        resolve(new Blob([record.data], { type: record.mimeType || 'audio/wav' }));
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveCachedAudioBlob(key: string, blob: Blob): Promise<void> {
  try {
    const buffer = await blob.arrayBuffer();
    const db = await openCacheDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      tx.objectStore(STORE_AUDIO).put({
        key,
        mimeType: blob.type || 'audio/wav',
        data: buffer,
        updatedAt: Date.now(),
      } satisfies CachedAudioRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    void pruneOldestIfNeeded(db, STORE_AUDIO, MAX_AUDIO_ENTRIES);
  } catch {
    // Ignore cache write failure
  }
}
