/**
 * Which save the store reads and writes. Each signed-in account gets its own slot so
 * one person's progress never loads, or uploads, under another person's account.
 * A null slot means "switching": reads return nothing and writes are dropped.
 */
export type StorageSlot = 'guest' | `user:${string}`;

let activeSlot: StorageSlot | null = 'guest';

export function getStorageSlot(): StorageSlot | null {
    return activeSlot;
}

export function setStorageSlot(slot: StorageSlot | null): void {
    activeSlot = slot;
}

export function slotForUser(userId: string): StorageSlot {
    return `user:${userId}`;
}

/** The guest slot keeps the pre-accounts record key so existing saves still load. */
export function slotRecordKey(slot: StorageSlot): string {
    return slot === 'guest' ? 'current' : slot;
}

export function slotLocalStorageKey(name: string, slot: StorageSlot): string {
    return slot === 'guest' ? name : `${name}:${slot}`;
}
