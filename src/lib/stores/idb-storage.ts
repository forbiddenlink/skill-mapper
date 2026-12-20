import type { StateStorage } from 'zustand/middleware';
import { idbHelper } from '../indexeddb';
import { config } from '../config';
import { getStorageSlot, slotLocalStorageKey, slotRecordKey } from './storage-slot';

const LEGACY_KEY = config.storage.key;

/**
 * Zustand StateStorage backed by IndexedDB with localStorage migration.
 * Falls back to localStorage when IndexedDB is unavailable.
 * Every read and write goes to the active storage slot, resolved before any await
 * so a write that started under one account never lands in another.
 */
export const idbStateStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === 'undefined') return null;
    const slot = getStorageSlot();
    if (slot === null) return null;
    const recordKey = slotRecordKey(slot);
    const localKey = slotLocalStorageKey(name, slot);

    try {
      if (idbHelper.isAvailable()) {
        const fromIdb = await idbHelper.loadState(recordKey);
        if (fromIdb != null) {
          // Persist layer expects the raw JSON string of { state, version }
          if (typeof fromIdb === 'string') return fromIdb;
          return JSON.stringify(fromIdb);
        }

        // One-time migration from the legacy localStorage payload, guest save only
        if (slot === 'guest') {
          const legacy = localStorage.getItem(name) ?? localStorage.getItem(LEGACY_KEY);
          if (legacy) {
            await idbHelper.saveState(JSON.parse(legacy), recordKey);
            return legacy;
          }
        }
      }
    } catch (error) {
      console.error('IndexedDB getItem failed, trying localStorage:', error);
    }

    try {
      if (slot === 'guest') return localStorage.getItem(name) ?? localStorage.getItem(LEGACY_KEY);
      return localStorage.getItem(localKey);
    } catch {
      return null;
    }
  },

  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') return;
    const slot = getStorageSlot();
    if (slot === null) return;
    const recordKey = slotRecordKey(slot);
    const localKey = slotLocalStorageKey(name, slot);

    try {
      if (idbHelper.isAvailable()) {
        await idbHelper.saveState(JSON.parse(value), recordKey);
      }
    } catch (error) {
      console.error('IndexedDB setItem failed, falling back to localStorage:', error);
    }

    try {
      localStorage.setItem(localKey, value);
    } catch (error) {
      console.error('localStorage setItem failed:', error);
    }
  },

  removeItem: async (name: string): Promise<void> => {
    if (typeof window === 'undefined') return;
    const slot = getStorageSlot();
    if (slot === null) return;
    const recordKey = slotRecordKey(slot);
    const localKey = slotLocalStorageKey(name, slot);

    try {
      if (idbHelper.isAvailable()) {
        await idbHelper.clearState(recordKey);
      }
    } catch (error) {
      console.error('IndexedDB removeItem failed:', error);
    }

    try {
      localStorage.removeItem(localKey);
      if (slot === 'guest') localStorage.removeItem(LEGACY_KEY);
    } catch {
      // ignore
    }
  },
};
