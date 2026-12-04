'use client';

import { useEffect, useState } from 'react';
import {
    Phone,
    Mail,
    Building2,
    Search,
    ChevronDown,
    ChevronRight,
    Clock,
    Inbox,
    X,
    Loader2,
} from 'lucide-react';

type Lead = {
    id: string;
    created_at: string;
    name: string;
    phone: string;
    email: string;
    company: string;
    industry: string;
    monthly_revenue: string;
    goal: string;
    status: string;
    ai_temperature: string | null;
    ai_reason: string | null;
    ai_score: number | null;
    ai_conversation_starter: string | null;
};

const statuses = [
    { value: 'new', label: 'Jauns' },
    { value: 'called', label: 'Piezvanīts' },
    { value: 'meeting_scheduled', label: 'Tikšanās norunāta' },
    { value: 'not_relevant', label: 'Nav aktuāls' },
];

const temperatures = [
    { value: 'hot', label: 'Karsts' },
    { value: 'warm', label: 'Silts' },
    { value: 'cold', label: 'Auksts' },
];

function getTemperature(value: string | null) {
    switch (value) {
        case 'hot':
            return {
                label: 'Karsts',
                color: '#b34c37',
            };
        case 'warm':
            return {
                label: 'Silts',
                color: '#a16b20',
            };
        case 'cold':
            return {
                label: 'Auksts',
                color: '#64748b',
            };
        default:
            return {
                label: 'Nav vērtējuma',
                color: '#707a73',
            };
    }
}

function formatLeadAge(
    createdAt: string,
    now: number
): string {
    const seconds = Math.max(
        0,
        Math.floor(
            (now - new Date(createdAt).getTime()) / 1000
        )
    );

    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return 'Tikko';
    if (minutes < 60) return `Pirms ${minutes} min.`;

    if (hours < 24) {
        return `Pirms ${hours} h ${minutes % 60} min.`;
    }

    return `Pirms ${days} d.`;
}

const selectClass =
    'min-w-0 rounded-md border border-border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary';

export default function LeadList() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [temperatureFilter, setTemperatureFilter] =
        useState('all');

    const [expandedId, setExpandedId] =
        useState<string | null>(null);

    const [updatingId, setUpdatingId] =
        useState<string | null>(null);

    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let active = true;
        let fetching = false;

        async function loadLeads() {
            if (fetching) return;
            fetching = true;

            try {
                const response = await fetch('/api/leads', {
                    cache: 'no-store',
                });

                if (response.status === 401) {
                    window.location.replace('/login');
                    return;
                }

                if (!response.ok) {
                    throw new Error('Failed to load leads');
                }

                const data = await response.json();

                if (active) {
                    setLeads(data.leads);
                }
            } catch {
                if (active) {
                    setError(
                        'Neizdevās ielādēt pieteikumus.'
                    );
                }
            } finally {
                fetching = false;

                if (active) {
                    setLoading(false);
                }
            }
        }

        loadLeads();

        const interval = setInterval(loadLeads, 5000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, []);

    async function updateStatus(
        id: string,
        status: string
    ) {
        setUpdatingId(id);
        setError('');

        try {
            const response = await fetch(
                `/api/leads/${id}`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ status }),
                }
            );

            if (response.status === 401) {
                window.location.replace('/login');
                return;
            }

            if (!response.ok) {
                throw new Error('Failed to update status');
            }

            setLeads((prev) =>
                prev.map((lead) =>
                    lead.id === id
                        ? { ...lead, status }
                        : lead
                )
            );
        } catch {
            setError('Neizdevās mainīt statusu.');
        } finally {
            setUpdatingId(null);
        }
    }

    const filteredLeads = leads.filter((lead) => {
        const query = search.trim().toLowerCase();

        const matchesSearch = [
            lead.name,
            lead.company,
            lead.phone,
            lead.email,
            lead.industry,
        ].some((value) =>
            value.toLowerCase().includes(query)
        );

        const matchesStatus =
            statusFilter === 'all' ||
            lead.status === statusFilter;

        const matchesTemperature =
            temperatureFilter === 'all' ||
            lead.ai_temperature === temperatureFilter;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesTemperature
        );
    });

    const stats = [
        {
            label: 'Kopā',
            value: leads.length,
            color: 'text-foreground',
        },
        {
            label: 'Jauni pieteikumi',
            value: leads.filter(
                (lead) => lead.status === 'new'
            ).length,
            color: 'text-primary',
        },
        {
            label: 'Karsti pieteikumi',
            value: leads.filter(
                (lead) => lead.ai_temperature === 'hot'
            ).length,
            color: 'text-hot',
        },
    ];

    const hasFilters =
        search !== '' ||
        statusFilter !== 'all' ||
        temperatureFilter !== 'all';

    function resetFilters() {
        setSearch('');
        setStatusFilter('all');
        setTemperatureFilter('all');
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center gap-3 py-24 text-muted">
                <Loader2
                    size={20}
                    className="animate-spin"
                />
                Ielādē pieteikumus...
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Statistics */}

            <section className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-lg border border-border bg-white">
                {stats.map((stat) => (
                    <div
                        key={stat.label}
                        className="p-3 sm:p-6"
                    >
                        <p className="text-xs text-muted sm:text-sm">
                            {stat.label}
                        </p>

                        <p
                            className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl ${stat.color}`}
                        >
                            {stat.value}
                        </p>
                    </div>
                ))}
            </section>

            {error && (
                <div
                    role="alert"
                    className="flex items-center justify-between gap-3 border-l-2 border-hot bg-red-50 px-4 py-3 text-hot"
                >
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Aizvērt paziņojumu"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Inbox */}

            <section className="overflow-hidden rounded-lg border border-border bg-white">

                {/* Search and filters */}

                <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">

                    <div className="relative min-w-0 flex-1">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />

                        <input
                            type="search"
                            aria-label="Meklēt pieteikumus"
                            placeholder="Meklēt pēc vārda, uzņēmuma..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            className="w-full rounded-md border border-border py-2.5 pl-10 pr-3 outline-none transition focus:border-primary"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex">

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            aria-label="Filtrēt pēc statusa"
                            className={selectClass}
                        >
                            <option value="all">
                                Visi statusi
                            </option>

                            {statuses.map((status) => (
                                <option
                                    key={status.value}
                                    value={status.value}
                                >
                                    {status.label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={temperatureFilter}
                            onChange={(e) =>
                                setTemperatureFilter(
                                    e.target.value
                                )
                            }
                            aria-label="Filtrēt pēc AI vērtējuma"
                            className={selectClass}
                        >
                            <option value="all">
                                Visi AI vērtējumi
                            </option>

                            {temperatures.map((temperature) => (
                                <option
                                    key={temperature.value}
                                    value={temperature.value}
                                >
                                    {temperature.label}
                                </option>
                            ))}

                            <option value="unrated" disabled>
                                Bez vērtējuma
                            </option>
                        </select>
                    </div>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-1.5 self-start px-2 py-2 text-sm text-muted hover:text-primary lg:self-auto"
                        >
                            <X size={15} />
                            Notīrīt filtrus
                        </button>
                    )}
                </div>

                {/* Table heading */}

                <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_24px] items-center gap-4 border-b border-border bg-background px-5 py-3 text-xs font-medium text-muted md:grid">
                    <span>Klients</span>
                    <span>AI vērtējums</span>
                    <span>Statuss</span>
                    <span>Saņemts</span>
                    <span />
                </div>

                {/* Empty state */}

                {filteredLeads.length === 0 && (
                    <div className="flex flex-col items-center px-6 py-20 text-center">

                        <Inbox
                            size={30}
                            strokeWidth={1.4}
                            className="mb-4 text-muted"
                        />

                        <h3 className="font-semibold">
                            Nav atrasts neviens pieteikums
                        </h3>

                        <p className="mt-2 text-sm text-muted">
                            {hasFilters
                                ? 'Mēģiniet mainīt meklēšanas kritērijus.'
                                : 'Jaunie pieteikumi parādīsies šeit.'}
                        </p>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-5 text-sm font-medium text-primary underline"
                            >
                                Notīrīt filtrus
                            </button>
                        )}
                    </div>
                )}

                {/* Lead rows */}

                {filteredLeads.map((lead) => {
                    const isExpanded =
                        expandedId === lead.id;

                    const temperature = getTemperature(
                        lead.ai_temperature
                    );

                    return (
                        <article
                            key={lead.id}
                            className="border-b border-border last:border-b-0"
                        >
                            <div
                                className={`grid grid-cols-2 items-center gap-3 px-4 py-4 transition md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_24px] md:gap-4 md:px-5 ${
                                    isExpanded
                                        ? 'bg-[#f0f3ef]'
                                        : 'hover:bg-background'
                                }`}
                            >

                                {/* Client */}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setExpandedId(
                                            isExpanded
                                                ? null
                                                : lead.id
                                        )
                                    }
                                    aria-expanded={isExpanded}
                                    className="col-span-2 flex min-w-0 items-center gap-3 text-left md:col-span-1"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#e6ece7] text-xs font-semibold text-primary">
                                        {lead.name
                                            .trim()
                                            .split(/\s+/)
                                            .slice(0, 2)
                                            .map((word) =>
                                                word.charAt(0)
                                            )
                                            .join('')
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-semibold">
                                            {lead.name}
                                        </p>

                                        <p className="mt-1 truncate text-xs text-muted">
                                            {lead.company}
                                        </p>
                                    </div>

                                    <span className="text-muted md:hidden">
                                        {isExpanded ? (
                                            <ChevronDown size={18} />
                                        ) : (
                                            <ChevronRight size={18} />
                                        )}
                                    </span>
                                </button>

                                {/* AI temperature */}

                                <div className="min-w-0">
                                    <div
                                        className="flex items-center gap-2 text-sm font-medium"
                                        style={{
                                            color: temperature.color,
                                        }}
                                    >
                                        <span
                                            className="h-2 w-2 shrink-0 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    temperature.color,
                                            }}
                                        />

                                        {temperature.label}
                                    </div>

                                    {lead.ai_score !== null && (
                                        <p className="mt-1 pl-4 text-xs tabular-nums text-muted">
                                            {lead.ai_score}/100
                                        </p>
                                    )}
                                </div>

                                {/* Status */}

                                <select
                                    value={lead.status}
                                    disabled={updatingId !== null}
                                    onChange={(e) =>
                                        updateStatus(
                                            lead.id,
                                            e.target.value
                                        )
                                    }
                                    aria-label={`Pieteikuma statuss: ${lead.name}`}
                                    className="w-full min-w-0 rounded-md border border-border bg-white px-2.5 py-2 text-xs font-medium outline-none focus:border-primary disabled:opacity-60"
                                >
                                    {statuses.map((status) => (
                                        <option
                                            key={status.value}
                                            value={status.value}
                                        >
                                            {status.label}
                                        </option>
                                    ))}
                                </select>

                                {/* Lead age */}

                                <div className="col-span-2 flex items-center gap-1.5 text-xs text-muted md:col-span-1">
                                    <Clock
                                        size={14}
                                        className="shrink-0"
                                    />

                                    <span
                                        title={new Date(
                                            lead.created_at
                                        ).toLocaleString('lv-LV')}
                                    >
                                        {formatLeadAge(
                                            lead.created_at,
                                            now
                                        )}
                                    </span>
                                </div>

                                {/* Expand button */}

                                <button
                                    type="button"
                                    aria-expanded={isExpanded}
                                    aria-label={
                                        isExpanded
                                            ? 'Sakļaut informāciju'
                                            : 'Atvērt informāciju'
                                    }
                                    onClick={() =>
                                        setExpandedId(
                                            isExpanded
                                                ? null
                                                : lead.id
                                        )
                                    }
                                    className="hidden items-center justify-center text-muted hover:text-primary md:flex"
                                >
                                    {isExpanded ? (
                                        <ChevronDown size={18} />
                                    ) : (
                                        <ChevronRight size={18} />
                                    )}
                                </button>
                            </div>

                            {/* Expanded lead details */}

                            {isExpanded && (
                                <div className="grid gap-6 border-t border-border bg-background p-5 sm:p-7 lg:grid-cols-[1fr_1.2fr]">

                                    {/* Contact information */}

                                    <div className="min-w-0 space-y-6">

                                        <div>
                                            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">
                                                Kontaktinformācija
                                            </h3>

                                            <div className="space-y-4">

                                                <div className="flex items-start gap-3">
                                                    <Building2
                                                        size={17}
                                                        className="mt-0.5 shrink-0 text-muted"
                                                    />

                                                    <div className="min-w-0">
                                                        <p className="break-words font-medium">
                                                            {lead.company}
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted">
                                                            {lead.industry}
                                                        </p>
                                                    </div>
                                                </div>

                                                <a
                                                    href={`tel:${lead.phone}`}
                                                    className="flex items-center gap-3 text-primary hover:underline"
                                                >
                                                    <Phone
                                                        size={17}
                                                        className="shrink-0 text-muted"
                                                    />

                                                    {lead.phone}
                                                </a>

                                                <a
                                                    href={`mailto:${lead.email}`}
                                                    className="flex items-center gap-3 break-all text-primary hover:underline"
                                                >
                                                    <Mail
                                                        size={17}
                                                        className="shrink-0 text-muted"
                                                    />

                                                    {lead.email}
                                                </a>
                                            </div>
                                        </div>

                                        <div className="border-t border-border pt-5">
                                            <p className="text-xs text-muted">
                                                Mēneša apgrozījums
                                            </p>

                                            <p className="mt-1 text-lg font-semibold">
                                                {lead.monthly_revenue} €
                                            </p>
                                        </div>

                                        <div>
                                            <h3 className="mb-2 font-semibold">
                                                Klienta mērķis
                                            </h3>

                                            <p className="whitespace-pre-wrap break-words leading-relaxed text-muted">
                                                {lead.goal}
                                            </p>
                                        </div>

                                        <p className="text-xs text-muted">
                                            Saņemts:{' '}
                                            {new Date(
                                                lead.created_at
                                            ).toLocaleString('lv-LV')}
                                        </p>
                                    </div>

                                    {/* AI analysis */}

                                    <div className="min-w-0 rounded-md border border-border bg-white p-5">

                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <h3 className="font-semibold">
                                                AI novērtējums
                                            </h3>

                                            <span
                                                className="text-sm font-medium"
                                                style={{
                                                    color: temperature.color,
                                                }}
                                            >
                                                {temperature.label}
                                            </span>
                                        </div>

                                        {lead.ai_temperature ? (
                                            <>
                                                {lead.ai_score !== null && (
                                                    <div className="mt-5">
                                                        <div className="flex items-baseline gap-1">
                                                            <span
                                                                className="text-4xl font-semibold tracking-tight tabular-nums"
                                                                style={{
                                                                    color: temperature.color,
                                                                }}
                                                            >
                                                                {lead.ai_score}
                                                            </span>

                                                            <span className="text-sm text-muted">
                                                                / 100
                                                            </span>
                                                        </div>

                                                        <div
                                                            role="meter"
                                                            aria-label="AI vērtējums"
                                                            aria-valuemin={0}
                                                            aria-valuemax={100}
                                                            aria-valuenow={
                                                                lead.ai_score
                                                            }
                                                            className="mt-3 h-1.5 overflow-hidden rounded-full bg-background"
                                                        >
                                                            <div
                                                                className="h-full rounded-full"
                                                                style={{
                                                                    width: `${lead.ai_score}%`,
                                                                    backgroundColor:
                                                                        temperature.color,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}

                                                <p className="mt-5 break-words text-sm leading-relaxed text-muted">
                                                    {lead.ai_reason}
                                                </p>

                                                {lead.ai_conversation_starter && (
                                                    <div className="mt-5 border-t border-border pt-5">
                                                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                                                            Ieteicamais sarunas sākums
                                                        </h4>

                                                        <div className="border-l-2 border-primary/30 pl-4">
                                                            <p className="break-words text-sm leading-relaxed">
                                                                {lead.ai_conversation_starter}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <p className="mt-5 text-sm leading-relaxed text-muted">
                                                AI novērtējums vēl nav pieejams.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </article>
                    );
                })}

                {/* Table footer */}

                <footer className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3 text-xs text-muted">
                    <span>
                        Pieteikumi: {filteredLeads.length} /{' '}
                        {leads.length}
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#527b65]" />
                        Automātiska atjaunošana
                    </span>
                </footer>
            </section>
        </div>
    );
}