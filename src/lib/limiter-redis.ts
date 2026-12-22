import { Redis } from '@upstash/redis';

/**
 * Redis client for rate limiters. Auto-pipelining is on by default in @upstash/redis,
 * and its Pipeline.exec crashes ("g.map is not a function") when Upstash answers the
 * /pipeline call with a non-array body. A limiter sends one command per request, so
 * batching gains nothing; send each command on its own instead.
 */
export function limiterRedis(url: string, token: string): Redis {
    return new Redis({ url, token, enableAutoPipelining: false });
}
