import { NextRequest, NextResponse } from 'next/server';
import { explainRequestSchema, getSkillFeedback } from '@/lib/groq';
import { getRawSkillNodes } from '@/lib/skill-data';
import { checkGlobalDailyCap, checkRateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Rate limit: 10 requests per minute per IP
    const rateLimit = await checkRateLimit(request);
    if (rateLimit.unavailable) {
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please retry shortly.' },
        { status: 503, headers: { 'Retry-After': '5' } }
      );
    }
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait and try again.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimit.resetInSeconds),
          },
        }
      );
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'AI feedback not configured' },
        { status: 503 }
      );
    }

    let raw: unknown;
    try {
      raw = await request.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be JSON.' }, { status: 400 });
    }

    const parsed = explainRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid request.',
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const skill = getRawSkillNodes().find((node) => node.id === parsed.data.skillId);
    if (!skill) {
      return NextResponse.json({ error: 'Unknown skill.' }, { status: 404 });
    }

    // Global daily ceiling on paid calls; fails closed if Redis is unavailable.
    const globalCap = await checkGlobalDailyCap();
    if (globalCap.unavailable) {
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please retry shortly.' },
        { status: 503, headers: { 'Retry-After': '5' } }
      );
    }
    if (!globalCap.success) {
      return NextResponse.json(
        { error: 'Daily AI feedback capacity reached. Please try again tomorrow.' },
        { status: 429, headers: { 'Retry-After': String(globalCap.resetInSeconds) } }
      );
    }

    const feedback = await getSkillFeedback({
      skillName: skill.data.title,
      skillCategory: skill.data.category,
      challengeType: 'concept',
      correctAnswer: skill.data.description,
      userAnswer: parsed.data.userAnswer,
    });

    return NextResponse.json(feedback);
  } catch (error) {
    console.error('AI feedback error:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback' },
      { status: 500 }
    );
  }
}
