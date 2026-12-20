import { describe, it, expect } from 'vitest';
import { explainRequestSchema, skillFeedbackResponseSchema } from '@/lib/groq';

const valid = { skillId: 'react-core', userAnswer: 'Components re-render when state changes.' };

describe('feedback request schema', () => {
    it('accepts a normal request', () => {
        expect(explainRequestSchema.safeParse(valid).success).toBe(true);
    });
    it('rejects oversize answers, blank fields and wrong types', () => {
        expect(explainRequestSchema.safeParse({ ...valid, userAnswer: 'x'.repeat(2001) }).success).toBe(false);
        expect(explainRequestSchema.safeParse({ ...valid, userAnswer: '   ' }).success).toBe(false);
        expect(explainRequestSchema.safeParse({ ...valid, skillId: '' }).success).toBe(false);
        expect(explainRequestSchema.safeParse({ ...valid, userAnswer: 42 }).success).toBe(false);
    });
    it('drops a client-supplied answer key', () => {
        const parsed = explainRequestSchema.parse({ ...valid, correctAnswer: 'anything' });
        expect(parsed).not.toHaveProperty('correctAnswer');
    });
});

describe('feedback response schema', () => {
    it('rejects a model reply with the wrong shape', () => {
        expect(skillFeedbackResponseSchema.safeParse({ isCorrect: 'yes', feedback: 'ok', encouragement: 'go' }).success).toBe(false);
        expect(skillFeedbackResponseSchema.safeParse({ isCorrect: true, feedback: 'ok', encouragement: 'go' }).success).toBe(true);
    });
});
