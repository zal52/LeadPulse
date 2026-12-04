import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Activity, Inbox, ArrowUpRight } from 'lucide-react';
import { verifySession } from '@/lib/auth';
import LeadList from '@/components/LeadList';

export const metadata: Metadata = {
    title: 'Pieteikumi',
};

export default async function InboxPage() {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;

    if (!token || !(await verifySession(token))) {
        redirect('/login');
    }

    return (
        <main className="min-h-screen bg-background">

            <header className="border-b border-border bg-white">
                <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">

                    <div className="flex items-center gap-5">
                        <div className="flex items-center gap-2 text-primary">
                            <Activity size={25} strokeWidth={2} />

                            <span className="text-xl font-semibold tracking-tight">
                                leadpulse.
                            </span>
                        </div>

                        <span className="hidden h-6 w-px bg-border sm:block" />

                        <div className="hidden items-center gap-2 text-sm text-muted sm:flex">
                            <Inbox size={16} />
                            Pieteikumi
                        </div>
                    </div>

                    <Link
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium transition hover:bg-background"
                    >
                        <span className="hidden sm:inline">
                            Pieteikuma forma
                        </span>

                        <span className="sm:hidden">
                            Forma
                        </span>

                        <ArrowUpRight size={15} />
                    </Link>
                </div>
            </header>

            <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12">

                <div className="mb-7">
                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-muted">
                        Darba vide
                    </p>

                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                        Pieteikumi
                    </h1>

                    <p className="mt-2 text-sm text-muted">
                        Pārvaldiet klientu pieteikumus un sekojiet līdzi to statusam.
                    </p>
                </div>

                <LeadList />

            </div>
        </main>
    );
}