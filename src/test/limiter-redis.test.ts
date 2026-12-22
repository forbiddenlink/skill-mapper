import { afterEach, describe, expect, it, vi } from 'vitest';
import { Ratelimit } from '@upstash/ratelimit';
import { limiterRedis } from '@/lib/limiter-redis';

// Production saw "TypeError: g.map is not a function" from Pipeline.exec: the
// auto-pipeline path calls res.map() on the /pipeline response and crashes when
// Upstash answers with something that is not an array. The limiter sends one
// command per request, so it gains nothing from auto-pipelining.
describe('limiterRedis', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('does not route limiter commands through /pipeline', async () => {
        const paths: string[] = [];
        vi.stubGlobal(
            'fetch',
            vi.fn(async (url: string) => {
                const path = new URL(url).pathname;
                paths.push(path);
                // A non-array pipeline body reproduces the production crash.
                if (path === '/pipeline') return new Response(JSON.stringify({}), { status: 200 });
                return new Response(JSON.stringify({ result: [19, 20] }), { status: 200 });
            })
        );

        const limiter = new Ratelimit({
            redis: limiterRedis('https://example.upstash.io', 'test-token'),
            limiter: Ratelimit.slidingWindow(20, '10 s'),
            timeout: 0,
        });

        const result = await limiter.limit('1.2.3.4');
        expect(result.success).toBe(true);
        expect(paths).not.toContain('/pipeline');
    });
});
