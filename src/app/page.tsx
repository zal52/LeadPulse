'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Activity, Loader2 } from 'lucide-react';

const fields = [
    {
        name: 'name',
        label: 'Vārds, uzvārds',
        type: 'text',
        placeholder: 'Jānis Bērziņš',
        autoComplete: 'name',
    },
    {
        name: 'phone',
        label: 'Tālrunis',
        type: 'tel',
        placeholder: '+371',
        autoComplete: 'tel',
    },
    {
        name: 'email',
        label: 'E-pasts',
        type: 'email',
        placeholder: 'janis@uznemums.lv',
        autoComplete: 'email',
    },
    {
        name: 'company',
        label: 'Uzņēmums',
        type: 'text',
        placeholder: 'Uzņēmums SIA',
        autoComplete: 'organization',
    },
    {
        name: 'industry',
        label: 'Nozare',
        type: 'text',
        placeholder: 'Piemēram, e-komercija',
        autoComplete: 'off',
    },
];

const inputClass =
    'w-full min-w-0 rounded-md border border-border bg-white px-3.5 py-3 text-sm text-foreground placeholder:text-muted/70 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10';

export default function Home() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (loading) return;

        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/leads', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.status === 429) {
                setError('Pārāk daudz pieteikumu. Lūdzu, mēģiniet vēlāk.');
                return;
            }

            if (!response.ok) {
                throw new Error('Submission failed');
            }

            form.reset();
            setSuccess(true);
        } catch {
            setError(
                'Neizdevās nosūtīt pieteikumu. Mēģiniet vēlreiz.'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-background lg:grid lg:grid-cols-[40%_60%]">

            {/* Brand panel */}
            <aside className="relative flex flex-col overflow-hidden bg-primary px-7 py-8 text-white sm:px-12 lg:min-h-screen lg:px-14 lg:py-12">

                <div className="flex items-center gap-2.5">
                    <Activity size={27} strokeWidth={2} />

                    <span className="text-xl font-semibold tracking-tight">
                        leadpulse.
                    </span>
                </div>

                <div className="relative z-10 py-14 lg:my-auto lg:py-20">

                    <div className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#a5b8ab]">
                        <span className="h-px w-6 bg-[#a5b8ab]" />
                        Sadarbība
                    </div>

                    <h1 className="max-w-md text-4xl font-medium leading-[1.08] tracking-[-0.045em] sm:text-5xl xl:text-6xl">
                        Sāksim ar sarunu.
                    </h1>

                    <p className="mt-6 max-w-sm text-base leading-relaxed text-[#b9c9bf]">
                        Pastāstiet par savu uzņēmumu un mērķiem.
                        Mēs sazināsimies ar jums, lai pārrunātu
                        nākamos soļus.
                    </p>
                </div>

                <div className="hidden lg:block">
                    <svg
                        viewBox="0 0 360 130"
                        fill="none"
                        className="mb-10 w-full max-w-md"
                        aria-hidden="true"
                    >
                        {Array.from({ length: 13 }, (_, i) => (
                            <line
                                key={`x-${i}`}
                                x1={i * 30}
                                y1="0"
                                x2={i * 30}
                                y2="130"
                                stroke="white"
                                strokeOpacity="0.07"
                            />
                        ))}

                        {Array.from({ length: 5 }, (_, i) => (
                            <line
                                key={`y-${i}`}
                                x1="0"
                                y1={i * 30}
                                x2="360"
                                y2={i * 30}
                                stroke="white"
                                strokeOpacity="0.07"
                            />
                        ))}

                        <path
                            d="M0 95 H65 L90 70 L120 85 L155 25 L185 110 L215 65 L250 80 L290 40 L325 55 L360 15"
                            stroke="#a5c5ae"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>

                <footer className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-[#a5b8ab]">
                    <span>© 2026 LeadPulse</span>
                    <span>LV</span>
                </footer>
            </aside>

            {/* Application form */}
            <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-16">

                <div className="w-full max-w-xl">

                    {success ? (
                        <div
                            className="py-12"
                            role="status"
                        >
                            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#e1ebe3] text-primary">
                                <Check size={24} />
                            </div>

                            <h2 className="text-3xl font-semibold tracking-tight">
                                Paldies par pieteikumu!
                            </h2>

                            <p className="mt-4 max-w-md leading-relaxed text-muted">
                                Jūsu pieteikums ir veiksmīgi
                                nosūtīts. Mēs ar jums sazināsimies.
                            </p>

                            <button
                                type="button"
                                onClick={() => setSuccess(false)}
                                className="mt-8 inline-flex items-center gap-2 border-b border-primary pb-1 font-medium text-primary"
                            >
                                Nosūtīt vēl vienu pieteikumu
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    ) : (
                        <>
                            <header className="mb-9">
                                <p className="mb-3 text-xs font-medium uppercase tracking-[0.15em] text-muted">
                                    Kontaktinformācija
                                </p>

                                <h2 className="text-3xl font-semibold tracking-tight">
                                    Pieteikuma forma
                                </h2>

                                <p className="mt-3 leading-relaxed text-muted">
                                    Aizpildiet informāciju par sevi
                                    un savu uzņēmumu.
                                </p>
                            </header>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-7"
                            >
                                <fieldset
                                    disabled={loading}
                                    className="space-y-7"
                                >
                                    <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">

                                        {fields.map((field) => (
                                            <label
                                                key={field.name}
                                                className="block min-w-0"
                                            >
                                                <span className="mb-2 block text-sm font-medium">
                                                    {field.label}
                                                </span>

                                                <input
                                                    name={field.name}
                                                    type={field.type}
                                                    placeholder={field.placeholder}
                                                    autoComplete={field.autoComplete}
                                                    required
                                                    className={inputClass}
                                                />
                                            </label>
                                        ))}

                                        <label className="block min-w-0">
                                            <span className="mb-2 block text-sm font-medium">
                                                Mēneša apgrozījums
                                            </span>

                                            <select
                                                name="monthly_revenue"
                                                required
                                                defaultValue=""
                                                className={inputClass}
                                            >
                                                <option value="" disabled>
                                                    Izvēlieties
                                                </option>

                                                <option value="0-1000">
                                                    Līdz 1 000 €
                                                </option>

                                                <option value="1000-5000">
                                                    1 000 – 5 000 €
                                                </option>

                                                <option value="5000-10000">
                                                    5 000 – 10 000 €
                                                </option>

                                                <option value="10000-50000">
                                                    10 000 – 50 000 €
                                                </option>

                                                <option value="50000+">
                                                    Virs 50 000 €
                                                </option>
                                            </select>
                                        </label>
                                    </div>

                                    <div className="border-t border-border pt-6">
                                        <label className="block">
                                            <span className="mb-2 block text-sm font-medium">
                                                Ko vēlaties sasniegt?
                                            </span>

                                            <textarea
                                                name="goal"
                                                required
                                                minLength={10}
                                                maxLength={2000}
                                                rows={4}
                                                placeholder="Pastāstiet par sava uzņēmuma mērķiem un pašreizējiem izaicinājumiem..."
                                                className={`${inputClass} resize-y`}
                                            />
                                        </label>

                                        <p className="mt-2 text-xs text-muted">
                                            Vismaz 10 rakstzīmes.
                                        </p>
                                    </div>
                                </fieldset>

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
                                    disabled={loading}
                                    className="flex w-full items-center justify-between rounded-md bg-primary px-5 py-4 font-medium text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60"
                                >
                                    <span>
                                        {loading
                                            ? 'Nosūta pieteikumu...'
                                            : 'Nosūtīt pieteikumu'}
                                    </span>

                                    {loading ? (
                                        <Loader2
                                            size={19}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <ArrowRight size={19} />
                                    )}
                                </button>

                                <p className="text-xs leading-relaxed text-muted">
                                    Visi lauki ir obligāti aizpildāmi.
                                </p>
                            </form>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
