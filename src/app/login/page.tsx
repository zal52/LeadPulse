'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Activity,
    ArrowRight,
    ArrowLeft,
    LockKeyhole,
    Loader2,
} from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();

    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (loading || pin.length !== 6) return;

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ pin }),
            });

            const data = await response.json();
if (response.status === 429) {
    setError('Pārāk daudz pieteikumu. Lūdzu, mēģiniet vēlāk.');
    return;
}

if (!response.ok) {
    setError(data.error || 'Servera kļūda');
    return;
}

            router.replace('/inbox');
        } catch {
            setError('Savienojuma kļūda');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen flex-col bg-background">

            {/* Header */}

            <header className="flex items-center justify-between px-6 py-7 sm:px-12">

                <Link
                    href="/"
                    className="flex items-center gap-2 text-primary"
                >
                    <Activity size={26} strokeWidth={2} />

                    <span className="text-xl font-semibold tracking-tight">
                        leadpulse.
                    </span>
                </Link>

                <span className="text-xs text-muted">
                    Darba vide
                </span>

            </header>

            {/* Login */}

            <section className="flex flex-1 items-center justify-center px-6 py-12">

                <div className="w-full max-w-[400px]">

                    <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-white text-primary">
                        <LockKeyhole
                            size={22}
                            strokeWidth={1.6}
                        />
                    </div>

                    <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-muted">
                        Autorizācija
                    </p>

                    <h1 className="text-3xl font-semibold tracking-tight">
                        Piekļuve darba videi
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-muted">
                        Ievadiet sešciparu PIN kodu, lai piekļūtu
                        klientu pieteikumiem.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-5"
                    >

                        <label className="block">

                            <span className="mb-2 block text-sm font-medium">
                                PIN kods
                            </span>

                            <input
                                type="password"
                                inputMode="numeric"
                                autoComplete="current-password"
                                value={pin}
                                onChange={(e) => {
                                    setPin(
                                        e.target.value
                                            .replace(/\D/g, '')
                                            .slice(0, 6)
                                    );
                                    setError('');
                                }}
                                placeholder="••••••"
                                maxLength={6}
                                minLength={6}
                                pattern="[0-9]{6}"
                                required
                                disabled={loading}
                                className="w-full rounded-md border border-border bg-white px-4 py-4 text-center text-2xl tracking-[0.5em] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                            />

                        </label>

                        {error && (
                            <p
                                role="alert"
                                className="border-l-2 border-hot bg-red-50 px-4 py-3 text-sm text-hot"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading || pin.length !== 6}
                            className="flex w-full items-center justify-between rounded-md bg-primary px-5 py-4 font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <span>
                                {loading
                                    ? 'Pārbauda...'
                                    : 'Pieslēgties'}
                            </span>

                            {loading ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <ArrowRight size={18} />
                            )}

                        </button>

                    </form>

                    <div className="mt-8 border-t border-border pt-6">

                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-primary"
                        >
                            <ArrowLeft size={15} />
                            Atgriezties pie pieteikuma formas
                        </Link>

                    </div>

                </div>

            </section>

            {/* Footer */}

            <footer className="flex items-center justify-between border-t border-border px-6 py-5 text-xs text-muted sm:px-12">
                <span>© 2026 LeadPulse</span>
                <span>LV</span>
            </footer>

        </main>
    );
}