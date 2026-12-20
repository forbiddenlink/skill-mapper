import { describe, it, expect, beforeEach } from 'vitest';
import { mergeSnapshots } from '@/lib/sync/merge';
import {
    MAX_SNAPSHOT_BYTES,
    parseSnapshot,
    snapshotBytes,
    toSnapshot,
    type Snapshot,
} from '@/lib/sync/snapshot';
import { useGameStore } from '@/lib/store';
import { MAX_CUSTOM_SKILLS, type CustomSkill } from '@/lib/custom-skills';

function snap(overrides: Partial<Snapshot> = {}): Snapshot {
    return {
        v: 1,
        resetGeneration: 0,
        xp: 0,
        nodes: { 'web-standards': { s: 'available' } },
        badges: [],
        achievements: [],
        dailies: [],
        activity: {},
        bosses: {},
        streak: 0,
        longestStreak: 0,
        streakShields: 0,
        lastActivityDate: null,
        lastVisit: 0,
        decayClockStartedAt: 0,
        settings: { sound: true, music: false, onboarded: false },
        customSkills: [],
        ...overrides,
    };
}

function skill(id: string, title: string, prerequisites: string[] = []): CustomSkill {
    return {
        id,
        title,
        description: '',
        category: 'frontend',
        tier: 'foundation',
        prerequisites,
        xpReward: 100,
        resources: [],
    };
}

describe('mergeSnapshots: counters', () => {
    it('adds XP earned on two devices since the shared base', () => {
        const base = snap({ xp: 100 });
        const local = snap({ xp: 150 });
        const server = snap({ xp: 130 });
        expect(mergeSnapshots(local, server, base).xp).toBe(180);
    });

    it('adds activity per day instead of picking one side', () => {
        const base = snap({ activity: { '2026-12-19': 10 } });
        const local = snap({ activity: { '2026-12-19': 30, '2026-12-20': 5 } });
        const server = snap({ activity: { '2026-12-19': 25 } });
        expect(mergeSnapshots(local, server, base).activity).toEqual({ '2026-12-19': 45, '2026-12-20': 5 });
    });

    it('keeps a shield spent on one device spent', () => {
        const base = snap({ streakShields: 2 });
        const local = snap({ streakShields: 1 });
        const server = snap({ streakShields: 2 });
        expect(mergeSnapshots(local, server, base).streakShields).toBe(1);
    });

    it('never goes below zero', () => {
        const base = snap({ xp: 50 });
        const local = snap({ xp: 0 });
        const server = snap({ xp: 20 });
        expect(mergeSnapshots(local, server, base).xp).toBe(0);
    });

    it('without a base, takes the larger value and never double counts', () => {
        const local = snap({ xp: 150, activity: { '2026-12-19': 30 } });
        const server = snap({ xp: 130, activity: { '2026-12-19': 25 } });
        const merged = mergeSnapshots(local, server, null);
        expect(merged.xp).toBe(150);
        expect(merged.activity['2026-12-19']).toBe(30);
    });
});

describe('mergeSnapshots: skills and sets', () => {
    it('keeps a decay made on this device when the server did not touch the skill', () => {
        const base = snap({ nodes: { 'web-standards': { s: 'mastered', t: 1 } } });
        const local = snap({ nodes: { 'web-standards': { s: 'decayed', t: 1 } } });
        const server = snap({ nodes: { 'web-standards': { s: 'mastered', t: 1 } } });
        expect(mergeSnapshots(local, server, base).nodes['web-standards']?.s).toBe('decayed');
    });

    it('takes the later practice when both sides changed a skill', () => {
        const base = snap({ nodes: { 'web-standards': { s: 'decayed', t: 1 } } });
        const local = snap({ nodes: { 'web-standards': { s: 'in-progress', t: 5 } } });
        const server = snap({ nodes: { 'web-standards': { s: 'mastered', t: 9 } } });
        expect(mergeSnapshots(local, server, base).nodes['web-standards']).toEqual({ s: 'mastered', t: 9 });
    });

    it('keeps additions from both sides and removals from this device', () => {
        const base = snap({ achievements: ['a', 'b'] });
        const local = snap({ achievements: ['a', 'c'] });
        const server = snap({ achievements: ['a', 'b', 'd'] });
        expect(mergeSnapshots(local, server, base).achievements.sort()).toEqual(['a', 'c', 'd']);
    });

    it('takes a setting changed here, otherwise the server value', () => {
        const base = snap();
        const local = snap({ settings: { sound: false, music: false, onboarded: false } });
        const server = snap({ settings: { sound: true, music: true, onboarded: true } });
        expect(mergeSnapshots(local, server, base).settings).toEqual({ sound: false, music: true, onboarded: true });
    });
});

describe('mergeSnapshots: reset', () => {
    it('a reset on another device beats stale progress here', () => {
        const base = snap({ xp: 500, resetGeneration: 0 });
        const local = snap({ xp: 600, resetGeneration: 0 });
        const server = snap({ xp: 0, resetGeneration: 1 });
        const merged = mergeSnapshots(local, server, base);
        expect(merged.xp).toBe(0);
        expect(merged.resetGeneration).toBe(1);
    });

    it('a reset here replaces the older server copy', () => {
        const local = snap({ xp: 0, resetGeneration: 2 });
        const server = snap({ xp: 900, resetGeneration: 1 });
        expect(mergeSnapshots(local, server, null)).toBe(local);
    });
});

describe('mergeSnapshots: custom skills', () => {
    it('keeps both skills when two devices create the same id independently', () => {
        const local = snap({
            customSkills: [skill('custom-rust', 'Rust basics'), skill('custom-rust-async', 'Async Rust', ['custom-rust'])],
            nodes: { 'custom-rust': { s: 'mastered', t: 3 } },
        });
        const server = snap({ customSkills: [skill('custom-rust', 'Rust for web')] });
        const merged = mergeSnapshots(local, server, snap());

        const titles = merged.customSkills.map((s) => s.title).sort();
        expect(titles).toEqual(['Async Rust', 'Rust basics', 'Rust for web']);
        const moved = merged.customSkills.find((s) => s.title === 'Rust basics');
        expect(moved?.id).not.toBe('custom-rust');
        const dependent = merged.customSkills.find((s) => s.title === 'Async Rust');
        expect(dependent?.prerequisites).toEqual([moved?.id]);
        expect(merged.nodes[moved?.id ?? '']?.s).toBe('mastered');
        expect(merged.customSkills.find((s) => s.id === 'custom-rust')?.title).toBe('Rust for web');
    });

    it('drops a skill deleted on one side and unchanged on the other', () => {
        const base = snap({ customSkills: [skill('custom-go', 'Go')] });
        const local = snap({ customSkills: [] });
        const server = snap({ customSkills: [skill('custom-go', 'Go')] });
        expect(mergeSnapshots(local, server, base).customSkills).toEqual([]);
    });

    it('keeps an edit made on either side', () => {
        const base = snap({ customSkills: [skill('custom-go', 'Go')] });
        const local = snap({ customSkills: [skill('custom-go', 'Go')] });
        const server = snap({ customSkills: [skill('custom-go', 'Go, edited')] });
        expect(mergeSnapshots(local, server, base).customSkills[0]?.title).toBe('Go, edited');
    });

    it('never exceeds the custom skill cap', () => {
        const many = (prefix: string) =>
            Array.from({ length: MAX_CUSTOM_SKILLS }, (_, i) => skill(`custom-${prefix}-${i}`, `${prefix} ${i}`));
        const merged = mergeSnapshots(snap({ customSkills: many('a') }), snap({ customSkills: many('b') }), snap());
        expect(merged.customSkills).toHaveLength(MAX_CUSTOM_SKILLS);
    });
});

describe('snapshot', () => {
    beforeEach(() => {
        useGameStore.getState().resetProgress();
    });

    it('round-trips the live store through the schema', () => {
        const parsed = parseSnapshot(toSnapshot(useGameStore.getState()));
        expect(parsed.ok).toBe(true);
    });

    it('bumps resetGeneration on every reset', () => {
        const before = useGameStore.getState().resetGeneration;
        useGameStore.getState().resetProgress();
        expect(useGameStore.getState().resetGeneration).toBe(before + 1);
    });

    it('upgrades v6 and v7 saves to a valid snapshot with resetGeneration 0', async () => {
        const migrate = useGameStore.persist.getOptions().migrate;
        if (!migrate) throw new Error('expected migrate');
        for (const version of [6, 7]) {
            const migrated = (await migrate({ userXP: 40, customSkills: [] }, version)) as { resetGeneration?: number };
            expect(migrated.resetGeneration).toBe(0);
            const parsed = parseSnapshot(toSnapshot({ ...useGameStore.getState(), ...migrated, resetGeneration: 0 }));
            expect(parsed.ok).toBe(true);
        }
    });

    it('rejects a malformed snapshot with the failing path', () => {
        const parsed = parseSnapshot({ ...snap(), xp: -5 });
        expect(parsed.ok).toBe(false);
        if (!parsed.ok) expect(parsed.error).toContain('xp');
    });

    it('a maximal snapshot stays under the size limit', () => {
        const nodes: Snapshot['nodes'] = {};
        for (let i = 0; i < 300; i++) nodes[`node-${i}`] = { s: 'mastered', t: 1_800_000_000_000 };
        const activity: Snapshot['activity'] = {};
        for (let d = 0; d < 1000; d++) activity[new Date(Date.UTC(2024, 0, 1 + d)).toISOString().slice(0, 10)] = 9999;
        const big = snap({
            nodes,
            activity,
            dailies: Array.from({ length: 2000 }, (_, i) => `2026-01-01-challenge-${i}`),
            customSkills: Array.from({ length: MAX_CUSTOM_SKILLS }, (_, i) => ({
                ...skill(`custom-skill-${i}`, 'x'.repeat(60)),
                description: 'd'.repeat(280),
            })),
        });
        expect(parseSnapshot(big).ok).toBe(true);
        expect(snapshotBytes(big)).toBeLessThan(MAX_SNAPSHOT_BYTES);
    });
});
