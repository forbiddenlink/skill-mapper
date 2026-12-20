import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();

vi.mock('groq-sdk', () => ({
    default: class {
        chat = { completions: { create } };
    },
}));

const request = {
    skillName: 'React',
    skillCategory: 'frontend',
    userAnswer: 'Components re-render when state changes.',
    challengeType: 'concept' as const,
};

function reply(content: string | null) {
    return { choices: [{ message: { content } }] };
}

async function loadGroq() {
    vi.resetModules();
    return import('@/lib/groq');
}

describe('getSkillFeedback', () => {
    beforeEach(() => {
        vi.stubEnv('GROQ_API_KEY', 'test-key');
        create.mockReset();
    });
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('asks a live model for strict structured output', async () => {
        const { getSkillFeedback, FEEDBACK_MODEL } = await loadGroq();
        create.mockResolvedValue(
            reply(JSON.stringify({ isCorrect: true, feedback: 'Right.', encouragement: 'Nice.', nextSteps: [] }))
        );

        const result = await getSkillFeedback(request);

        expect(result.isCorrect).toBe(true);
        expect(FEEDBACK_MODEL).not.toMatch(/llama-3\.[13]/);
        expect(create).toHaveBeenCalledWith(
            expect.objectContaining({
                model: FEEDBACK_MODEL,
                response_format: expect.objectContaining({
                    type: 'json_schema',
                    json_schema: expect.objectContaining({ strict: true }),
                }),
            })
        );
    });

    it('rejects a reply that is not JSON or has the wrong shape', async () => {
        const { getSkillFeedback } = await loadGroq();
        create.mockResolvedValueOnce(reply('not json'));
        await expect(getSkillFeedback(request)).rejects.toThrow('not valid JSON');

        create.mockResolvedValueOnce(reply(JSON.stringify({ isCorrect: 'yes' })));
        await expect(getSkillFeedback(request)).rejects.toThrow('did not match');

        create.mockResolvedValueOnce(reply(null));
        await expect(getSkillFeedback(request)).rejects.toThrow('No response');
    });

    it('returns a fallback without calling Groq when no key is set', async () => {
        vi.stubEnv('GROQ_API_KEY', '');
        const { getSkillFeedback } = await loadGroq();

        const result = await getSkillFeedback(request);

        expect(result.isCorrect).toBe(false);
        expect(create).not.toHaveBeenCalled();
    });
});
