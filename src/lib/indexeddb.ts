/**
 * IndexedDB Utility for Skill Mapper
 * Provides robust offline storage with better capacity than localStorage
 */

const DB_NAME = 'skill-mapper-db';
const DB_VERSION = 1;
const STORE_NAME = 'game-state';
const GUEST_RECORD = 'current';
const FALLBACK_KEY = 'skill-mapper-storage';

function fallbackKey(key: string): string {
    return key === GUEST_RECORD ? FALLBACK_KEY : `${FALLBACK_KEY}:${key}`;
}

export interface StoredGameState {
    id: string; // 'current' for the guest save, 'user:<id>' for a signed-in account
    timestamp: number;
    version: number;
    state: unknown;
}

class IndexedDBHelper {
    private dbPromise: Promise<IDBDatabase> | null = null;

    private async getDB(): Promise<IDBDatabase> {
        this.dbPromise ??= new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(new Error(request.error?.message || 'Failed to open database'));
            request.onsuccess = () => resolve(request.result);

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
        });

        return this.dbPromise;
    }

    async saveState(state: unknown, key: string = GUEST_RECORD): Promise<void> {
        try {
            const db = await this.getDB();
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            const data: StoredGameState = {
                id: key,
                timestamp: Date.now(),
                version: 1,
                state,
            };

            await new Promise<void>((resolve, reject) => {
                const request = store.put(data);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(new Error(request.error?.message || 'Failed to save state'));
            });
        } catch (error) {
            console.error('Failed to save state to IndexedDB:', error);
            // Fallback to localStorage
            this.fallbackSave(state, key);
        }
    }

    async loadState(key: string = GUEST_RECORD): Promise<unknown> {
        try {
            const db = await this.getDB();
            const transaction = db.transaction([STORE_NAME], 'readonly');
            const store = transaction.objectStore(STORE_NAME);

            const data = await new Promise<StoredGameState | undefined>((resolve, reject) => {
                const request = store.get(key);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(new Error(request.error?.message || 'Failed to load state'));
            });

            return data?.state || null;
        } catch (error) {
            console.error('Failed to load state from IndexedDB:', error);
            // Fallback to localStorage
            return this.fallbackLoad(key);
        }
    }

    async clearState(key: string = GUEST_RECORD): Promise<void> {
        try {
            const db = await this.getDB();
            const transaction = db.transaction([STORE_NAME], 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            await new Promise<void>((resolve, reject) => {
                const request = store.delete(key);
                request.onsuccess = () => resolve();
                request.onerror = () => reject(new Error(request.error?.message || 'Failed to clear state'));
            });
        } catch (error) {
            console.error('Failed to clear state from IndexedDB:', error);
        }
    }

    async exportState(): Promise<string> {
        const state = await this.loadState();
        return JSON.stringify({
            version: 1,
            timestamp: Date.now(),
            state,
        }, null, 2);
    }

    async importState(jsonString: string): Promise<void> {
        try {
            const data = JSON.parse(jsonString);
            if (data.version && data.state) {
                await this.saveState(data.state);
            } else {
                throw new Error('Invalid save file format');
            }
        } catch (error) {
            console.error('Failed to import state:', error);
            throw error;
        }
    }

    // Fallback methods for browsers without IndexedDB support
    private fallbackSave(state: unknown, key: string): void {
        try {
            localStorage.setItem(fallbackKey(key), JSON.stringify(state));
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }

    private fallbackLoad(key: string): unknown {
        try {
            const data = localStorage.getItem(fallbackKey(key));
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return null;
        }
    }

    // Check if IndexedDB is available
    isAvailable(): boolean {
        return typeof indexedDB !== 'undefined';
    }
}

export const idbHelper = new IndexedDBHelper();

// Export convenience functions
export const saveGameState = (state: unknown) => idbHelper.saveState(state);
export const loadGameState = () => idbHelper.loadState();
export const clearGameState = () => idbHelper.clearState();
export const exportGameState = () => idbHelper.exportState();
export const importGameState = (json: string) => idbHelper.importState(json);
