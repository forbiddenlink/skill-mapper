import { getInitialSkills, type SkillStatus } from '../skill-data';
import { makeCustomSkillId, MAX_CUSTOM_SKILLS, type CustomSkill } from '../custom-skills';
import type { BossProgressEntry } from '../stores/user-store';
import type { NodeProgress, Snapshot } from './snapshot';

/**
 * Three-way merge of a device's progress with the account's server copy.
 *
 * `base` is the last snapshot both sides agreed on (what this device last pulled or
 * pushed). Comparing each side against it tells us what each side changed, so:
 * - XP, activity and shields earned on two devices add up instead of one copy winning;
 * - an undo, a decay or a spent shield on one device is kept, not overwritten by the
 *   unchanged value on the other side;
 * - a reset (a newer `resetGeneration`) replaces the older side wholesale, so a stale
 *   device cannot bring reset progress back.
 *
 * With no base (first sync on this device) nothing can be attributed to a side, so the
 * merge keeps the furthest progress from either and never adds counters together.
 */
export function mergeSnapshots(local: Snapshot, server: Snapshot, base: Snapshot | null): Snapshot {
    if (local.resetGeneration !== server.resetGeneration) {
        return local.resetGeneration > server.resetGeneration ? local : server;
    }
    if (base && base.resetGeneration !== server.resetGeneration) base = null;
    return base ? threeWay(local, server, base) : union(local, server);
}

const RANK: Record<SkillStatus, number> = {
    locked: 0,
    available: 1,
    'in-progress': 2,
    decayed: 3,
    mastered: 4,
};

function sameNode(a: NodeProgress | undefined, b: NodeProgress | undefined): boolean {
    return a?.s === b?.s && a?.t === b?.t;
}

/** When both sides changed a skill, the later practice wins, then the further status. */
function pickNode(a: NodeProgress, b: NodeProgress): NodeProgress {
    const ta = a.t ?? 0;
    const tb = b.t ?? 0;
    if (ta !== tb) return ta > tb ? a : b;
    return RANK[a.s] >= RANK[b.s] ? a : b;
}

function addDelta(server: number, local: number, base: number): number {
    return Math.max(0, server + (local - base));
}

function mergeSet(local: string[], server: string[], base: string[]): string[] {
    const baseSet = new Set(base);
    const localSet = new Set(local);
    const removed = new Set(base.filter((id) => !localSet.has(id)));
    const out = server.filter((id) => !removed.has(id));
    const seen = new Set(out);
    for (const id of local) {
        if (!baseSet.has(id) && !seen.has(id)) {
            out.push(id);
            seen.add(id);
        }
    }
    return out;
}

function unionList(a: string[], b: string[]): string[] {
    return [...new Set([...a, ...b])];
}

function laterDay(a: string | null, b: string | null): string | null {
    if (!a) return b;
    if (!b) return a;
    return a >= b ? a : b;
}

/** The streak belongs to whichever side was active most recently. */
function streakFields(local: Snapshot, server: Snapshot): Pick<Snapshot, 'streak' | 'lastActivityDate'> {
    const day = laterDay(local.lastActivityDate, server.lastActivityDate);
    if (day === local.lastActivityDate && day !== server.lastActivityDate) {
        return { streak: local.streak, lastActivityDate: day };
    }
    if (day === server.lastActivityDate && day !== local.lastActivityDate) {
        return { streak: server.streak, lastActivityDate: day };
    }
    return { streak: Math.max(local.streak, server.streak), lastActivityDate: day };
}

function sameSkill(a: CustomSkill | undefined, b: CustomSkill | undefined): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Merge custom skills by id. A skill added on both sides under one id with different
 * content keeps the server copy; the local one gets a fresh id, and local skills that
 * depended on it follow the rename.
 */
function mergeCustomSkills(
    local: CustomSkill[],
    server: CustomSkill[],
    base: CustomSkill[] | null
): { skills: CustomSkill[]; renamed: Map<string, string> } {
    const byId = (list: CustomSkill[]) => new Map(list.map((s) => [s.id, s]));
    const l = byId(local);
    const s = byId(server);
    const b = base ? byId(base) : new Map<string, CustomSkill>();
    const renamed = new Map<string, string>();
    const taken = new Set([...getInitialSkills().map((n) => n.id), ...l.keys(), ...s.keys()]);

    const out: CustomSkill[] = [];
    const fromLocal = new Set<CustomSkill>();
    for (const serverSkill of server) {
        const id = serverSkill.id;
        const localSkill = l.get(id);
        const baseSkill = b.get(id);
        if (base && baseSkill && !localSkill && sameSkill(serverSkill, baseSkill)) continue; // deleted here
        if (localSkill && !sameSkill(localSkill, serverSkill)) {
            if (baseSkill) {
                // Edited on one or both sides: an edit beats an unchanged copy, and local wins a tie.
                if (sameSkill(localSkill, baseSkill)) {
                    out.push(serverSkill);
                } else {
                    out.push(localSkill);
                    fromLocal.add(localSkill);
                }
                continue;
            }
            // Same id created independently on both sides: keep both.
            const fresh = makeCustomSkillId(localSkill.title, taken);
            taken.add(fresh);
            renamed.set(id, fresh);
        }
        out.push(serverSkill);
    }
    for (const localSkill of local) {
        const nextId = renamed.get(localSkill.id);
        if (nextId) {
            const moved = { ...localSkill, id: nextId };
            out.push(moved);
            fromLocal.add(moved);
            continue;
        }
        if (s.has(localSkill.id)) continue;
        const baseSkill = b.get(localSkill.id);
        if (base && baseSkill && sameSkill(localSkill, baseSkill)) continue; // deleted on the server
        out.push(localSkill);
        fromLocal.add(localSkill);
    }

    // Local skills that depended on a renamed local skill follow it to the new id.
    const remapped = out.map((skill) =>
        fromLocal.has(skill)
            ? { ...skill, prerequisites: skill.prerequisites.map((p) => renamed.get(p) ?? p) }
            : skill
    );
    return { skills: keepValidOrder(remapped), renamed };
}

/** Keep only skills whose prerequisites exist earlier in the list, up to the cap. */
function keepValidOrder(skills: CustomSkill[]): CustomSkill[] {
    const known = new Set(getInitialSkills().map((n) => n.id));
    const kept: CustomSkill[] = [];
    let pending = skills;
    let progressed = true;
    while (progressed && pending.length > 0 && kept.length < MAX_CUSTOM_SKILLS) {
        progressed = false;
        const next: CustomSkill[] = [];
        for (const skill of pending) {
            if (kept.length < MAX_CUSTOM_SKILLS && !known.has(skill.id) && skill.prerequisites.every((p) => known.has(p))) {
                kept.push(skill);
                known.add(skill.id);
                progressed = true;
            } else {
                next.push(skill);
            }
        }
        pending = next;
    }
    return kept;
}

function renameKeys<T>(record: Record<string, T>, renamed: Map<string, string>): Record<string, T> {
    if (renamed.size === 0) return record;
    const out: Record<string, T> = {};
    for (const [id, value] of Object.entries(record)) out[renamed.get(id) ?? id] = value;
    return out;
}

function threeWay(local: Snapshot, server: Snapshot, base: Snapshot): Snapshot {
    const { skills: customSkills, renamed } = mergeCustomSkills(local.customSkills, server.customSkills, base.customSkills);
    const localNodes = renameKeys(local.nodes, renamed);

    const nodes: Record<string, NodeProgress> = {};
    for (const id of new Set([...Object.keys(server.nodes), ...Object.keys(localNodes)])) {
        const l = localNodes[id];
        const s = server.nodes[id];
        const b = base.nodes[id];
        if (!l) {
            if (s) nodes[id] = s;
        } else if (!s) {
            nodes[id] = l;
        } else if (sameNode(l, b)) {
            nodes[id] = s;
        } else if (sameNode(s, b)) {
            nodes[id] = l;
        } else {
            nodes[id] = pickNode(l, s);
        }
    }

    const activity: Record<string, number> = {};
    for (const day of new Set([...Object.keys(server.activity), ...Object.keys(local.activity)])) {
        const value = addDelta(server.activity[day] ?? 0, local.activity[day] ?? 0, base.activity[day] ?? 0);
        if (value > 0) activity[day] = value;
    }

    const bosses: Record<string, BossProgressEntry> = {};
    for (const id of new Set([...Object.keys(server.bosses), ...Object.keys(local.bosses)])) {
        const l = local.bosses[id];
        const s = server.bosses[id];
        const b = base.bosses[id];
        bosses[id] = {
            completed: Boolean(l?.completed || s?.completed),
            attempts: addDelta(s?.attempts ?? 0, l?.attempts ?? 0, b?.attempts ?? 0),
            bestScore: Math.max(l?.bestScore ?? 0, s?.bestScore ?? 0),
        };
    }

    const pickSetting = (key: keyof Snapshot['settings']) =>
        local.settings[key] !== base.settings[key] ? local.settings[key] : server.settings[key];

    return {
        v: server.v,
        resetGeneration: server.resetGeneration,
        xp: addDelta(server.xp, local.xp, base.xp),
        nodes,
        badges: mergeSet(local.badges, server.badges, base.badges),
        achievements: mergeSet(local.achievements, server.achievements, base.achievements),
        dailies: mergeSet(local.dailies, server.dailies, base.dailies),
        activity,
        bosses,
        ...streakFields(local, server),
        longestStreak: Math.max(local.longestStreak, server.longestStreak),
        streakShields: Math.min(3, addDelta(server.streakShields, local.streakShields, base.streakShields)),
        lastVisit: Math.max(local.lastVisit, server.lastVisit),
        decayClockStartedAt: Math.max(local.decayClockStartedAt, server.decayClockStartedAt),
        settings: { sound: pickSetting('sound'), music: pickSetting('music'), onboarded: pickSetting('onboarded') },
        customSkills,
    };
}

function union(local: Snapshot, server: Snapshot): Snapshot {
    const { skills: customSkills, renamed } = mergeCustomSkills(local.customSkills, server.customSkills, null);
    const localNodes = renameKeys(local.nodes, renamed);

    const nodes: Record<string, NodeProgress> = { ...server.nodes };
    for (const [id, l] of Object.entries(localNodes)) {
        const s = nodes[id];
        nodes[id] = s ? (RANK[l.s] === RANK[s.s] ? pickNode(l, s) : RANK[l.s] > RANK[s.s] ? l : s) : l;
    }

    const activity: Record<string, number> = { ...server.activity };
    for (const [day, value] of Object.entries(local.activity)) activity[day] = Math.max(activity[day] ?? 0, value);

    const bosses: Record<string, BossProgressEntry> = { ...server.bosses };
    for (const [id, l] of Object.entries(local.bosses)) {
        const s = bosses[id];
        bosses[id] = s
            ? { completed: l.completed || s.completed, attempts: Math.max(l.attempts, s.attempts), bestScore: Math.max(l.bestScore, s.bestScore) }
            : l;
    }

    return {
        v: server.v,
        resetGeneration: server.resetGeneration,
        xp: Math.max(local.xp, server.xp),
        nodes,
        badges: unionList(server.badges, local.badges),
        achievements: unionList(server.achievements, local.achievements),
        dailies: unionList(server.dailies, local.dailies),
        activity,
        bosses,
        ...streakFields(local, server),
        longestStreak: Math.max(local.longestStreak, server.longestStreak),
        streakShields: Math.max(local.streakShields, server.streakShields),
        lastVisit: Math.max(local.lastVisit, server.lastVisit),
        decayClockStartedAt: Math.max(local.decayClockStartedAt, server.decayClockStartedAt),
        settings: server.settings,
        customSkills,
    };
}
