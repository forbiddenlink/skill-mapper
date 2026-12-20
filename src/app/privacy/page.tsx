import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = {
    title: 'Privacy policy',
    description: 'What Skill Mapper stores, where it goes, and how to delete it.',
};

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy policy" updated="December 20, 2026">
            <p>
                Skill Mapper is a personal project. It collects as little as it can to run the skill tree, and it never
                sells your data.
            </p>

            <h2>Without an account</h2>
            <p>
                Your progress (unlocked skills, XP, streaks, custom skills) lives in your browser&apos;s IndexedDB. It
                stays on your device. Clearing site data removes it.
            </p>

            <h2>If you sign in</h2>
            <p>You can sign in with GitHub or Google. From that provider Skill Mapper receives:</p>
            <ul>
                <li>your name, email address and profile picture</li>
                <li>an account ID that links your sign-in to your saved progress</li>
            </ul>
            <p>
                Skill Mapper stores that profile and a copy of your progress in a Postgres database hosted by Neon, so
                your progress follows you across devices. It does not ask for access to your repositories, contacts,
                files or anything else.
            </p>

            <h2>AI feedback</h2>
            <p>
                When you use the explain step after a quiz, the text you write and the skill it is about are sent to
                Groq to grade it. Do not put personal information in that answer.
            </p>

            <h2>Analytics and error reports</h2>
            <ul>
                <li>PostHog records page views and button clicks to show which features get used.</li>
                <li>Vercel Analytics and Speed Insights record page performance.</li>
                <li>Sentry and Axiom receive error reports and server logs so bugs can be fixed.</li>
                <li>Your IP address is used briefly to rate-limit requests and block abuse.</li>
            </ul>

            <h2>Deleting your data</h2>
            <p>
                Local progress: clear this site&apos;s data in your browser. Account data: open an issue on the{' '}
                <a href="https://github.com/forbiddenlink/skill-mapper/issues">Skill Mapper GitHub repository</a> and
                your account and saved progress will be deleted.
            </p>

            <h2>Changes</h2>
            <p>If this policy changes, the date at the top of this page changes with it.</p>
        </LegalPage>
    );
}
