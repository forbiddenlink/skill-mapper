import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '@/lib/store';
import { getInitialSkills } from '@/lib/skill-data';
import {
    makeCustomSkillId,
    parseCustomSkillsFile,
    sanitizeStoredCustomSkills,
    toCustomSkillsFile,
    type CustomSkill,
} from '@/lib/custom-skills';

const shippedId = getInitialSkills()[0]!.id;

function skill(overrides: Partial<CustomSkill> = {}): CustomSkill {
    return {
        id: 'custom-webgpu',
        title: 'WebGPU basics',
        description: 'Compute and render pipelines in the browser.',
        category: 'frontend',
        tier: 'frontend-2',
        prerequisites: [],
        xpReward: 100,
        resources: [],
        ...overrides,
    };
}

function persistOptions() {
    return useGameStore.persist.getOptions();
}

describe('custom skill validation', () => {
    it('accepts a valid file', () => {
        const result = parseCustomSkillsFile(toCustomSkillsFile([skill({ prerequisites: [shippedId] })]));
        expect(result.ok).toBe(true);
    });

    it('rejects ids without the custom- prefix, so a file cannot overwrite shipped skills', () => {
        const result = parseCustomSkillsFile(toCustomSkillsFile([skill({ id: shippedId })]));
        expect(result.ok).toBe(false);
    });

    it('rejects a prerequisite that is unknown or listed later (no cycles)', () => {
        const later = skill({ id: 'custom-b', title: 'B' });
        const first = skill({ id: 'custom-a', title: 'A', prerequisites: ['custom-b'] });
        expect(parseCustomSkillsFile(toCustomSkillsFile([first, later])).ok).toBe(false);
        expect(parseCustomSkillsFile(toCustomSkillsFile([skill({ prerequisites: ['nope'] })])).ok).toBe(false);
    });

    it('rejects javascript: resource links', () => {
        const bad = skill({ resources: [{ label: 'x', url: 'javascript:alert(1)', type: 'article' }] });
        expect(parseCustomSkillsFile(toCustomSkillsFile([bad])).ok).toBe(false);
    });

    it('rejects files that are not custom skills files', () => {
        expect(parseCustomSkillsFile({ version: 2, state: {} }).ok).toBe(false);
        expect(parseCustomSkillsFile(null).ok).toBe(false);
    });

    it('drops corrupt stored skills instead of breaking hydration', () => {
        expect(sanitizeStoredCustomSkills([{ id: 'custom-x' }])).toEqual([]);
        expect(sanitizeStoredCustomSkills(undefined)).toEqual([]);
        expect(sanitizeStoredCustomSkills([skill()])).toHaveLength(1);
    });

    it('makes unique ids from titles', () => {
        expect(makeCustomSkillId('WebGPU Basics!', new Set())).toBe('custom-webgpu-basics');
        expect(makeCustomSkillId('WebGPU Basics', new Set(['custom-webgpu-basics']))).toBe('custom-webgpu-basics-2');
        expect(makeCustomSkillId('!!!', new Set())).toBe('custom-skill');
    });
});

describe('custom skills in the store', () => {
    beforeEach(() => {
        useGameStore.getState().replaceCustomSkills([]);
        useGameStore.getState().resetProgress();
    });

    it('adds a node and an edge, and opens it when its prerequisite is mastered', () => {
        const store = useGameStore.getState();
        store.completeSkill(shippedId);
        expect(store.addCustomSkill(skill({ prerequisites: [shippedId] })).ok).toBe(true);

        const state = useGameStore.getState();
        expect(state.nodes.find((n) => n.id === 'custom-webgpu')?.data.status).toBe('available');
        expect(state.edges.some((e) => e.source === shippedId && e.target === 'custom-webgpu')).toBe(true);
    });

    it('locks a new skill whose prerequisite is not mastered', () => {
        useGameStore.getState().addCustomSkill(skill({ prerequisites: [shippedId] }));
        expect(useGameStore.getState().nodes.find((n) => n.id === 'custom-webgpu')?.data.status).toBe('locked');
    });

    it('blocks removing a skill another custom skill depends on', () => {
        const store = useGameStore.getState();
        store.addCustomSkill(skill());
        store.addCustomSkill(skill({ id: 'custom-wgsl', title: 'WGSL', prerequisites: ['custom-webgpu'] }));

        expect(useGameStore.getState().removeCustomSkill('custom-webgpu').ok).toBe(false);
        expect(useGameStore.getState().removeCustomSkill('custom-wgsl').ok).toBe(true);
        expect(useGameStore.getState().removeCustomSkill('custom-webgpu').ok).toBe(true);
        expect(useGameStore.getState().nodes.some((n) => n.id.startsWith('custom-'))).toBe(false);
    });

    it('keeps custom skills through a progress reset', () => {
        useGameStore.getState().addCustomSkill(skill());
        useGameStore.getState().resetProgress();
        expect(useGameStore.getState().nodes.some((n) => n.id === 'custom-webgpu')).toBe(true);
    });

    it('keeps custom nodes and their progress through hydration (regression: merge dropped non-catalog nodes)', () => {
        useGameStore.getState().addCustomSkill(skill());
        useGameStore.getState().completeSkill('custom-webgpu');
        const { partialize, merge } = persistOptions();
        const saved = partialize!(useGameStore.getState());

        const merged = merge!(saved, useGameStore.getInitialState());
        expect(merged.customSkills).toHaveLength(1);
        expect(merged.nodes.find((n) => n.id === 'custom-webgpu')?.data.status).toBe('mastered');
        expect(merged.edges.length).toBeGreaterThan(0);
    });

    it('migrates a v6 save to an empty custom skill list', () => {
        const { migrate } = persistOptions();
        const migrated = migrate!({ nodes: [], userXP: 0 }, 6) as { customSkills?: unknown };
        expect(migrated.customSkills).toEqual([]);
    });

    it('import keeps progress on skills with the same id', () => {
        const store = useGameStore.getState();
        store.addCustomSkill(skill());
        store.completeSkill('custom-webgpu');
        const result = useGameStore.getState().replaceCustomSkills([skill(), skill({ id: 'custom-wgsl', title: 'WGSL' })]);

        expect(result.ok).toBe(true);
        const nodes = useGameStore.getState().nodes;
        expect(nodes.find((n) => n.id === 'custom-webgpu')?.data.status).toBe('mastered');
        expect(nodes.find((n) => n.id === 'custom-wgsl')?.data.status).toBe('available');
    });
});
