import Link from 'next/link';
import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = {
    title: 'Terms of service',
    description: 'The terms for using Skill Mapper.',
};

export default function TermsPage() {
    return (
        <LegalPage title="Terms of service" updated="December 20, 2026">
            <p>Skill Mapper is a free learning tool. By using it, you agree to these terms.</p>

            <h2>Use</h2>
            <ul>
                <li>Use Skill Mapper to learn and track your own progress.</li>
                <li>Do not try to break, overload or scrape the service.</li>
                <li>Custom skills and answers you write stay yours. Keep them free of anything unlawful.</li>
            </ul>

            <h2>Accounts</h2>
            <p>
                Signing in is optional. You are responsible for the GitHub or Google account you sign in with. Accounts
                that abuse the service can be removed.
            </p>

            <h2>No warranty</h2>
            <p>
                Skill Mapper is provided as is. Content, AI feedback and saved progress may contain mistakes or be
                lost. Keep an export of your progress if it matters to you.
            </p>

            <h2>Privacy</h2>
            <p>
                See the <Link href="/privacy">privacy policy</Link> for what is stored and how to delete it.
            </p>

            <h2>Changes</h2>
            <p>If these terms change, the date at the top of this page changes with it.</p>
        </LegalPage>
    );
}
