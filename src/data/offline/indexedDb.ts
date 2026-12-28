import type { SyncQueueItem } from '../../types/domain';

const DB_NAME = 'bcs_ogrojatra_offline';
const DB_VERSION = 1;
const STORE_PACKS = 'content_packs';
const STORE_QUEUE = 'sync_queue';

export interface CachedPackRecord {
  key: string;
  data: unknown;
  savedAt: string;
  sizeBytes: number;
}

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PACKS)) {
        db.createObjectStore(STORE_PACKS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'idempotencyKey' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveOfflinePack(key: string, data: unknown): Promise<CachedPackRecord> {
  const serialized = JSON.stringify(data);
  const record: CachedPackRecord = {
    key,
    data,
    savedAt: new Date().toISOString(),
    sizeBytes: new Blob([serialized]).size,
  };

  if (!isIndexedDbAvailable()) {
    try {
      localStorage.setItem(`offline_pack_${key}`, serialized);
    } catch {
      // ignore quota errors
    }
    return record;
  }

  const db = await openOfflineDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PACKS, 'readwrite');
      tx.objectStore(STORE_PACKS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save offline pack'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function readOfflinePack<T>(key: string): Promise<T | null> {
  if (!isIndexedDbAvailable()) {
    try {
      const raw = localStorage.getItem(`offline_pack_${key}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  const db = await openOfflineDb();
  try {
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_PACKS, 'readonly');
      const req = tx.objectStore(STORE_PACKS).get(key);
      req.onsuccess = () => {
        const result = req.result as CachedPackRecord | undefined;
        resolve(result ? (result.data as T) : null);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read offline pack'));
    });
  } finally {
    db.close();
  }
}

export async function listOfflinePacks(): Promise<CachedPackRecord[]> {
  if (!isIndexedDbAvailable()) return [];
  const db = await openOfflineDb();
  try {
    return await new Promise<CachedPackRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PACKS, 'readonly');
      const req = tx.objectStore(STORE_PACKS).getAll();
      req.onsuccess = () => resolve((req.result as CachedPackRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to list offline packs'));
    });
  } finally {
    db.close();
  }
}

export async function enqueueSyncMutation(
  item: Omit<SyncQueueItem, 'createdAt' | 'retries'>,
): Promise<void> {
  const fullItem: SyncQueueItem = {
    ...item,
    createdAt: new Date().toISOString(),
    retries: 0,
  };
  if (!isIndexedDbAvailable()) return;
  const db = await openOfflineDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(fullItem);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to enqueue sync item'));
    });
  } finally {
    db.close();
  }
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  if (!isIndexedDbAvailable()) return [];
  const db = await openOfflineDb();
  try {
    return await new Promise<SyncQueueItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readonly');
      const req = tx.objectStore(STORE_QUEUE).getAll();
      req.onsuccess = () => resolve((req.result as SyncQueueItem[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to read sync queue'));
    });
  } finally {
    db.close();
  }
}

export async function clearSyncQueueItem(idempotencyKey: string): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await openOfflineDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).delete(idempotencyKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete sync item'));
    });
  } finally {
    db.close();
  }
}

export async function clearAllOfflineData(): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await openOfflineDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_PACKS, STORE_QUEUE], 'readwrite');
      tx.objectStore(STORE_PACKS).clear();
      tx.objectStore(STORE_QUEUE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear offline data'));
    });
  } finally {
    db.close();
  }
}
