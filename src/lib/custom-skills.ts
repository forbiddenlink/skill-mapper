import { z } from 'zod';
import type { Edge } from 'reactflow';
import {
    buildPrerequisiteEdges,
    getInitialSkills,
    type SkillCategory,
    type SkillNode,
    type SkillTier,
} from './skill-data';
import { unlockEligibleSkills } from './stores/node-merge';

const CATEGORIES = ['frontend', 'backend', 'devops', 'cs', 'ml', 'data'] as const satisfies readonly SkillCategory[];
const TIERS = ['foundation', 'frontend-2', 'backend-data', 'ai-engineer', 'systems'] as const satisfies readonly SkillTier[];

export const CUSTOM_ID_PREFIX = 'custom-';
export const MAX_CUSTOM_SKILLS = 100;

const resourceSchema = z.object({
    label: z.string().trim().min(1).max(80),
    url: z.url({ protocol: /^https?$/ }),
    type: z.enum(['video', 'article', 'course', 'paper', 'lab']),
});

export const customSkillSchema = z.object({
    id: z.string().regex(/^custom-[a-z0-9-]{1,64}$/),
    title: z.string().trim().min(1).max(60),
    description: z.string().trim().max(280),
    category: z.enum(CATEGORIES),
    tier: z.enum(TIERS),
    prerequisites: z.array(z.string()).max(8),
    xpReward: z.number().int().min(10).max(1000),
    resources: z.array(resourceSchema).max(5),
});

export type CustomSkill = z.infer<typeof customSkillSchema>;

export const customSkillsFileSchema = z.object({
    kind: z.literal('skill-mapper/custom-skills'),
    version: z.literal(1),
    skills: z.array(customSkillSchema).max(MAX_CUSTOM_SKILLS),
});

export type CustomSkillsFile = z.infer<typeof customSkillsFileSchema>;

export type ValidationResult = { ok: true; skills: CustomSkill[] } | { ok: false; error: string };

/**
 * Check a list of custom skills against the shipped catalog. A skill may only depend
 * on shipped skills or custom skills listed before it, so the graph stays acyclic.
 */
export function validateCustomSkills(skills: CustomSkill[]): ValidationResult {
    const known = new Set(getInitialSkills().map((n) => n.id));
    const titles = new Set<string>();
    for (const skill of skills) {
        if (known.has(skill.id)) return { ok: false, error: `Duplicate skill id "${skill.id}".` };
        const titleKey = skill.title.toLowerCase();
        if (titles.has(titleKey)) return { ok: false, error: `Two skills are named "${skill.title}".` };
        for (const req of skill.prerequisites) {
            if (!known.has(req)) {
                return { ok: false, error: `"${skill.title}" requires "${req}", which is not an earlier skill.` };
            }
        }
        known.add(skill.id);
        titles.add(titleKey);
    }
    return { ok: true, skills };
}

/** Parse untrusted JSON (a file or a stored value) into validated custom skills. */
export function parseCustomSkillsFile(input: unknown): ValidationResult {
    const parsed = customSkillsFileSchema.safeParse(input);
    if (!parsed.success) {
        const issue = parsed.error.issues[0];
        const where = issue?.path.length ? ` at ${issue.path.join('.')}` : '';
        return { ok: false, error: `Not a valid custom skills file${where}: ${issue?.message ?? 'unknown error'}.` };
    }
    return validateCustomSkills(parsed.data.skills);
}

export function toCustomSkillsFile(skills: CustomSkill[]): CustomSkillsFile {
    return { kind: 'skill-mapper/custom-skills', version: 1, skills };
}

/** Saved custom skills that fail validation are dropped rather than breaking hydration. */
export function sanitizeStoredCustomSkills(input: unknown): CustomSkill[] {
    const result = parseCustomSkillsFile(toCustomSkillsFile(Array.isArray(input) ? input : []));
    return result.ok ? result.skills : [];
}

export function makeCustomSkillId(title: string, taken: Set<string>): string {
    const slug =
        title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'skill';
    let id = `${CUSTOM_ID_PREFIX}${slug}`;
    for (let n = 2; taken.has(id); n++) id = `${CUSTOM_ID_PREFIX}${slug}-${n}`;
    return id;
}

export function isCustomSkillId(id: string): boolean {
    return id.startsWith(CUSTOM_ID_PREFIX);
}

function customSkillToNode(skill: CustomSkill): SkillNode {
    return {
        id: skill.id,
        type: 'skill',
        position: { x: 0, y: 0 },
        data: {
            ...skill,
            status: skill.prerequisites.length === 0 ? 'available' : 'locked',
        },
    };
}

/** Shipped skills followed by the learner's own, with every unlockable skill opened. */
export function buildCatalog(customSkills: CustomSkill[]): SkillNode[] {
    return [...getInitialSkills(), ...customSkills.map(customSkillToNode)];
}

/**
 * Add one custom skill to an existing tree. Its status follows the current progress
 * of its prerequisites, so a skill built on mastered work opens straight away.
 */
export function appendCustomSkillNode(nodes: SkillNode[], skill: CustomSkill): SkillNode[] {
    const placed = nodes.length > 0 ? Math.max(...nodes.map((n) => n.position.y)) + 160 : 0;
    const node = { ...customSkillToNode(skill), position: { x: 0, y: placed } };
    return unlockEligibleSkills([...nodes, node]);
}

export function buildCatalogEdges(nodes: SkillNode[]): Edge[] {
    return buildPrerequisiteEdges(nodes);
}
