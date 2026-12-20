import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { idbStateStorage } from '@/lib/stores/idb-storage';
import { setStorageSlot, slotForUser } from '@/lib/stores/storage-slot';

const NAME = 'skill-mapper-storage';

describe('storage slots', () => {
    beforeEach(() => {
        localStorage.clear();
        setStorageSlot('guest');
    });
    afterEach(() => {
        setStorageSlot('guest');
    });

    it('keeps guest and account saves apart', async () => {
        await idbStateStorage.setItem(NAME, 'guest-save');
        setStorageSlot(slotForUser('u1'));
        expect(await idbStateStorage.getItem(NAME)).toBeNull();
        await idbStateStorage.setItem(NAME, 'account-save');
        expect(await idbStateStorage.getItem(NAME)).toBe('account-save');
        setStorageSlot('guest');
        expect(await idbStateStorage.getItem(NAME)).toBe('guest-save');
    });

    it('keeps two accounts apart', async () => {
        setStorageSlot(slotForUser('u1'));
        await idbStateStorage.setItem(NAME, 'one');
        setStorageSlot(slotForUser('u2'));
        await idbStateStorage.setItem(NAME, 'two');
        setStorageSlot(slotForUser('u1'));
        expect(await idbStateStorage.getItem(NAME)).toBe('one');
    });

    it('drops writes and reads nothing while switching', async () => {
        await idbStateStorage.setItem(NAME, 'guest-save');
        setStorageSlot(null);
        await idbStateStorage.setItem(NAME, 'lost');
        expect(await idbStateStorage.getItem(NAME)).toBeNull();
        setStorageSlot('guest');
        expect(await idbStateStorage.getItem(NAME)).toBe('guest-save');
    });

    it('removing an account save leaves the guest save', async () => {
        await idbStateStorage.setItem(NAME, 'guest-save');
        setStorageSlot(slotForUser('u1'));
        await idbStateStorage.setItem(NAME, 'account-save');
        await idbStateStorage.removeItem(NAME);
        expect(await idbStateStorage.getItem(NAME)).toBeNull();
        setStorageSlot('guest');
        expect(await idbStateStorage.getItem(NAME)).toBe('guest-save');
    });
});
