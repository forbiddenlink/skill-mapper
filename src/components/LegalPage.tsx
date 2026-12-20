import Link from 'next/link';
import type { ReactNode } from 'react';

interface LegalPageProps {
    title: string;
    updated: string;
    children: ReactNode;
}

export function LegalPage({ title, updated, children }: LegalPageProps) {
    return (
        <main className="min-h-dvh bg-canvas px-4 py-16 text-foreground">
            <article className="mx-auto max-w-2xl space-y-6 leading-relaxed text-text-muted [&_h2]:pt-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_a]:text-signal [&_a]:underline">
                <Link href="/" className="text-sm no-underline">
                    Back to your skill tree
                </Link>
                <h1 className="font-display text-3xl font-semibold text-foreground">{title}</h1>
                <p className="font-mono text-xs uppercase tracking-[0.2em]">Last updated {updated}</p>
                {children}
            </article>
        </main>
    );
}
