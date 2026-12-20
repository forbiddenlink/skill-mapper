import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const getSkillFeedback = vi.hoisted(() => vi.fn());

vi.mock('@/lib/rate-limit', () => ({
    checkRateLimit: async () => ({ success: true }),
    checkGlobalDailyCap: async () => ({ success: true }),
}));

vi.mock('@/lib/groq', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/lib/groq')>()),
    getSkillFeedback,
}));

const { POST } = await import('@/app/api/ai/feedback/route');
const { getRawSkillNodes } = await import('@/lib/skill-data');

const post = (body: unknown) =>
    POST(
        new NextRequest('https://example.com/api/ai/feedback', {
            method: 'POST',
            body: JSON.stringify(body),
        })
    );

describe('POST /api/ai/feedback', () => {
    beforeEach(() => {
        vi.stubEnv('GROQ_API_KEY', 'test-key');
        getSkillFeedback.mockReset();
        getSkillFeedback.mockResolvedValue({ isCorrect: true, feedback: 'Right.', encouragement: 'Nice.' });
    });
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('grades against the server copy of the skill, not the request', async () => {
        const skill = getRawSkillNodes()[0]!;

        const res = await post({ skillId: skill.id, userAnswer: 'My explanation', correctAnswer: 'forged key' });

        expect(res.status).toBe(200);
        expect(getSkillFeedback).toHaveBeenCalledWith({
            skillName: skill.data.title,
            skillCategory: skill.data.category,
            challengeType: 'concept',
            correctAnswer: skill.data.description,
            userAnswer: 'My explanation',
        });
    });

    it('returns 404 for an unknown skill without calling the model', async () => {
        const res = await post({ skillId: 'not-a-skill', userAnswer: 'My explanation' });

        expect(res.status).toBe(404);
        expect(getSkillFeedback).not.toHaveBeenCalled();
    });

    it('returns 400 for an invalid body', async () => {
        const res = await post({ skillId: 'web-standards' });

        expect(res.status).toBe(400);
    });

    it('returns 503 when no Groq key is configured', async () => {
        vi.stubEnv('GROQ_API_KEY', '');

        const res = await post({ skillId: 'web-standards', userAnswer: 'My explanation' });

        expect(res.status).toBe(503);
    });
});
