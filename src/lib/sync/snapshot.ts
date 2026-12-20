import { z } from 'zod';
import { customSkillSchema, MAX_CUSTOM_SKILLS, type CustomSkill } from '../custom-skills';
import type { SkillNode, SkillStatus } from '../skill-data';
import type { BossProgressEntry } from '../stores/user-store';

/**
 * The compact, versioned shape that goes to and from the server. It carries progress
 * only (node status and practice time, not whole nodes) so the largest valid save
 * stays far under the request size limit.
 */
export const SNAPSHOT_VERSION = 1;
export const MAX_SNAPSHOT_BYTES = 256 * 1024;

const STATUSES = ['locked', 'available', 'in-progress', 'mastered', 'decayed'] as const satisfies readonly SkillStatus[];

const idSchema = z.string().min(1).max(80);
const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const count = z.number().int().min(0).max(1_000_000_000);

export const nodeProgressSchema = z.object({
    s: z.enum(STATUSES),
    t: z.number().int().min(0).optional(),
});

export const bossEntrySchema = z.object({
    completed: z.boolean(),
    attempts: count,
    bestScore: count,
});

export const snapshotSchema = z.object({
    v: z.literal(SNAPSHOT_VERSION),
    resetGeneration: count,
    xp: count,
    nodes: z.record(idSchema, nodeProgressSchema),
    badges: z.array(idSchema).max(500),
    achievements: z.array(idSchema).max(500),
    dailies: z.array(idSchema).max(5000),
    activity: z.record(daySchema, count),
    bosses: z.record(idSchema, bossEntrySchema),
    streak: count,
    longestStreak: count,
    streakShields: z.number().int().min(0).max(3),
    lastActivityDate: daySchema.nullable(),
    lastVisit: z.number().int().min(0),
    decayClockStartedAt: z.number().int().min(0),
    settings: z.object({ sound: z.boolean(), music: z.boolean(), onboarded: z.boolean() }),
    customSkills: z.array(customSkillSchema).max(MAX_CUSTOM_SKILLS),
});

export type NodeProgress = z.infer<typeof nodeProgressSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;

/** The persisted store fields a snapshot is built from and applied to. */
export interface SyncableState {
    nodes: SkillNode[];
    userXP: number;
    unlockedBadges: string[];
    achievements: string[];
    completedDailyChallenges: string[];
    activityCalendar: Record<string, number>;
    bossProgress: Record<string, BossProgressEntry>;
    streak: number;
    longestStreak: number;
    streakShields: number;
    lastActivityDate: string | null;
    lastVisit: number;
    decayClockStartedAt: number;
    soundEnabled: boolean;
    musicEnabled: boolean;
    hasOnboarded: boolean;
    customSkills: CustomSkill[];
    resetGeneration: number;
}

export function toSnapshot(state: SyncableState): Snapshot {
    const nodes: Record<string, NodeProgress> = {};
    for (const node of state.nodes) {
        const t = node.data.lastPracticedAt;
        nodes[node.id] = typeof t === 'number' && t > 0 ? { s: node.data.status, t } : { s: node.data.status };
    }
    return {
        v: SNAPSHOT_VERSION,
        resetGeneration: state.resetGeneration,
        xp: state.userXP,
        nodes,
        badges: [...state.unlockedBadges],
        achievements: [...state.achievements],
        dailies: [...state.completedDailyChallenges],
        activity: { ...state.activityCalendar },
        bosses: { ...state.bossProgress },
        streak: state.streak,
        longestStreak: state.longestStreak,
        streakShields: state.streakShields,
        lastActivityDate: state.lastActivityDate,
        lastVisit: state.lastVisit,
        decayClockStartedAt: state.decayClockStartedAt,
        settings: { sound: state.soundEnabled, music: state.musicEnabled, onboarded: state.hasOnboarded },
        customSkills: state.customSkills,
    };
}

export type ParsedSnapshot = { ok: true; snapshot: Snapshot } | { ok: false; error: string };

/** Validate an untrusted snapshot (from the network or a stored base). */
export function parseSnapshot(input: unknown): ParsedSnapshot {
    const parsed = snapshotSchema.safeParse(input);
    if (parsed.success) return { ok: true, snapshot: parsed.data };
    const issue = parsed.error.issues[0];
    const where = issue?.path.length ? ` at ${issue.path.join('.')}` : '';
    return { ok: false, error: `Invalid progress snapshot${where}: ${issue?.message ?? 'unknown error'}.` };
}

export function snapshotBytes(snapshot: Snapshot): number {
    return new TextEncoder().encode(JSON.stringify(snapshot)).length;
}

export function isEmptySnapshot(snapshot: Snapshot): boolean {
    return (
        snapshot.xp === 0 &&
        snapshot.badges.length === 0 &&
        snapshot.achievements.length === 0 &&
        snapshot.customSkills.length === 0 &&
        !Object.values(snapshot.nodes).some((n) => n.s === 'in-progress' || n.s === 'mastered' || n.s === 'decayed')
    );
}
