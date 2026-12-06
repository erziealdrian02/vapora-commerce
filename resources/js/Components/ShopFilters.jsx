import { Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import BottomSheet from '@/Components/BottomSheet';
import { PRICE_PRESETS, TOGGLES, emptyFilters, facetCounts, filterProducts } from '@/lib/catalog';

const MAX_CHIPS = 6; // per section in the list layout, then "Lihat semua (n)"

export const isGroupActive = (g, s) => (
    g.kind === 'price' ? !!(s.price.min || s.price.max)
        : g.kind === 'toggles' ? TOGGLES.some((t) => s.toggles[t.id])
            : (s.sel[g.id] ?? []).length > 0
);

const presetOn = (s, pr) => s.price.min === pr.min && s.price.max === pr.max;

/** The state after tapping an option. Multi groups toggle a value; price presets replace the range. */
export function toggleOption(s, g, value) {
    if (g.kind === 'price') {
        const pr = PRICE_PRESETS.find((p) => p.id === value);
        return { ...s, price: presetOn(s, pr) ? { min: '', max: '' } : { min: pr.min, max: pr.max } };
    }
    if (g.kind === 'toggles') return { ...s, toggles: { ...s.toggles, [value]: !s.toggles[value] } };
    const cur = s.sel[g.id] ?? [];
    return { ...s, sel: { ...s.sel, [g.id]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] } };
}

const optionOn = (s, g, value) => (
    g.kind === 'price' ? presetOn(s, PRICE_PRESETS.find((p) => p.id === value))
        : g.kind === 'toggles' ? !!s.toggles[value]
            : (s.sel[g.id] ?? []).includes(value)
);

const countOf = (counts, g, value) => (g.kind === 'price' ? counts.price?.[value] : g.kind === 'toggles' ? counts.more?.[value] : counts[g.id]?.[value]) ?? 0;

export function OptionChip({ on, disabled, count, children, onClick }) {
    return (
        <button
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={onClick}
            className={`h-8 px-3 inline-flex items-center gap-1.5 rounded-full text-xs whitespace-nowrap transition-colors ${
                on ? 'bg-primary text-on-primary font-medium'
                : disabled ? 'bg-surface border border-border text-text-muted/50 cursor-not-allowed'
                : 'bg-surface border border-border text-text-secondary hover:text-text-primary'
            }`}
        >
            {children}
            {count != null && <span className={`tabular-nums text-[11px] ${on ? 'text-on-primary/70' : 'text-text-muted'}`}>{count}</span>}
        </button>
    );
}

function PriceInputs({ s, setS, idPrefix }) {
    const set = (k) => (e) => setS({ ...s, price: { ...s.price, [k]: e.target.value.replace(/\D/g, '') } });
    return (
        <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
                <label htmlFor={`${idPrefix}-min`} className="sr-only">Harga minimum</label>
                <input id={`${idPrefix}-min`} inputMode="numeric" placeholder="Min (Rp)" value={s.price.min} onChange={set('min')} className="w-full h-10 bg-dark border border-border rounded-lg px-3 text-text-primary text-sm placeholder-text-muted focus:outline-none focus:border-primary" />
            </div>
            <div>
                <label htmlFor={`${idPrefix}-max`} className="sr-only">Harga maksimum</label>
                <input id={`${idPrefix}-max`} inputMode="numeric" placeholder="Maks (Rp)" value={s.price.max} onChange={set('max')} className="w-full h-10 bg-dark border border-border rounded-lg px-3 text-text-primary text-sm placeholder-text-muted focus:outline-none focus:border-primary" />
            </div>
        </div>
    );
}

/** Options of one filter group as chips with counts. Options that would give 0 products are disabled. */
function GroupChips({ g, s, setS, counts, limit }) {
    const opts = limit ? g.options.slice(0, limit) : g.options;
    return (
        <div className="flex flex-wrap gap-2">
            {opts.map((o) => {
                const on = optionOn(s, g, o.value);
                const n = countOf(counts, g, o.value);
                return <OptionChip key={o.value} on={on} disabled={!on && n === 0} count={n} onClick={() => setS(toggleOption(s, g, o.value))}>{o.label}</OptionChip>;
            })}
        </div>
    );
}

/**
 * Phone filter sheet. Edits a draft; "Tampilkan N produk" shows the live result count and applies it.
 * Up to 5 groups: one list of sections. More: two panels (groups left, options right).
 */
export function FilterSheet({ open, onClose, groups, products, state, onApply }) {
    const [draft, setDraft] = useState(state);
    const [panel, setPanel] = useState(groups[0]?.id);
    const [expanded, setExpanded] = useState({});
    useEffect(() => {
        if (!open) return;
        setDraft(state);
        setPanel(groups[0]?.id);
        setExpanded({});
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- reset only when the sheet opens

    const counts = useMemo(() => facetCounts(products, draft, groups), [products, draft, groups]);
    const total = useMemo(() => filterProducts(products, draft, groups).length, [products, draft, groups]);
    const twoPanel = groups.length > 5;
    const current = groups.find((g) => g.id === panel) ?? groups[0];

    const body = (g, limit) => (
        <>
            <GroupChips g={g} s={draft} setS={setDraft} counts={counts} limit={limit} />
            {g.kind === 'price' && <PriceInputs s={draft} setS={setDraft} idPrefix="sheet-price" />}
        </>
    );

    return (
        <BottomSheet
            open={open}
            onClose={onClose}
            title="Filter"
            bodyClassName={twoPanel ? 'flex overflow-hidden' : undefined}
            footer={(
                <div className="grid grid-cols-[auto_1fr] gap-2">
                    <button type="button" onClick={() => setDraft(emptyFilters(draft))} className="h-11 px-5 rounded-lg bg-raised border border-border text-sm font-medium text-text-primary hover:bg-border transition-colors">Reset</button>
                    <button type="button" onClick={() => onApply(draft)} className="h-11 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors tabular-nums">
                        Tampilkan {total} produk
                    </button>
                </div>
            )}
        >
            {twoPanel ? (
                <>
                    <nav aria-label="Grup filter" className="w-32 shrink-0 overflow-y-auto overscroll-contain border-r border-border bg-dark/40 h-[min(60vh,26rem)]">
                        {groups.map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                aria-current={current.id === g.id ? 'true' : undefined}
                                onClick={() => setPanel(g.id)}
                                className={`w-full min-h-11 px-3 py-2 flex items-center justify-between gap-2 text-left text-xs transition-colors ${current.id === g.id ? 'bg-surface text-text-primary font-medium' : 'text-text-secondary hover:text-text-primary'}`}
                            >
                                <span>{g.label}</span>
                                {isGroupActive(g, draft) && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-label="ada filter aktif" />}
                            </button>
                        ))}
                    </nav>
                    <div className="flex-1 min-w-0 overflow-y-auto overscroll-contain p-4 h-[min(60vh,26rem)]">
                        <h3 className="text-sm font-medium text-text-primary mb-2">{current.label}</h3>
                        {body(current)}
                    </div>
                </>
            ) : (
                <div className="space-y-5">
                    {groups.map((g) => {
                        const more = g.options.length - MAX_CHIPS;
                        return (
                            <section key={g.id}>
                                <h3 className="text-sm font-medium text-text-primary mb-2">{g.label}</h3>
                                {body(g, expanded[g.id] ? null : MAX_CHIPS)}
                                {more > 0 && (
                                    <button type="button" onClick={() => setExpanded((e) => ({ ...e, [g.id]: !e[g.id] }))} className="mt-2 text-xs text-primary hover:underline">
                                        {expanded[g.id] ? 'Tampilkan lebih sedikit' : `Lihat semua (${g.options.length})`}
                                    </button>
                                )}
                            </section>
                        );
                    })}
                </div>
            )}
        </BottomSheet>
    );
}

/** Desktop sidebar: category tree and the same filter groups as the phone sheet, each section collapsible. Applies at once. */
export function DesktopFilters({ tree, group, sub, categoryHref, groups, products, state, onChange }) {
    const counts = useMemo(() => facetCounts(products, state, groups), [products, state, groups]);
    const [price, setPrice] = useState(state);
    useEffect(() => setPrice(state), [state.price.min, state.price.max]); // eslint-disable-line react-hooks/exhaustive-deps

    const link = (on) => `flex items-center justify-between gap-2 py-1 text-sm transition-colors ${on ? 'text-text-primary font-medium' : 'text-text-secondary hover:text-text-primary'}`;

    return (
        <div className="bg-surface border border-border rounded-2xl p-6 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto [scrollbar-width:thin]">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                Filter
            </h3>

            <Section title="Kategori">
                <Link href={categoryHref(null, null)} preserveScroll className={link(!group)}>Semua produk</Link>
                {tree.filter((g) => g.count > 0 || g.id === group?.id).map((g) => (
                    <div key={g.id}>
                        <Link href={categoryHref(g, null)} preserveScroll className={link(group?.id === g.id && !sub)}>
                            {g.name}<span className="text-xs text-text-muted tabular-nums">{g.count}</span>
                        </Link>
                        {group?.id === g.id && (
                            <div className="pl-3 border-l border-border ml-1">
                                {g.children.filter((c) => c.count > 0 || c.id === sub?.id).map((c) => (
                                    <Link key={c.id} href={categoryHref(g, c)} preserveScroll className={link(sub?.id === c.id)}>
                                        {c.name}<span className="text-xs text-text-muted tabular-nums">{c.count}</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </Section>

            {groups.map((g) => (
                <Section key={g.id} title={g.label}>
                    {g.options.map((o) => {
                        const on = optionOn(state, g, o.value);
                        const n = countOf(counts, g, o.value);
                        return (
                            <label key={o.value} className={`flex items-center gap-3 py-1 ${!on && n === 0 ? 'opacity-40' : 'cursor-pointer'}`}>
                                <input type="checkbox" checked={on} disabled={!on && n === 0} onChange={() => onChange(toggleOption(state, g, o.value))} className="w-4 h-4 rounded border-border bg-dark accent-primary" />
                                <span className="text-text-secondary text-sm flex-1">{o.label}</span>
                                <span className="text-xs text-text-muted tabular-nums">{n}</span>
                            </label>
                        );
                    })}
                    {g.kind === 'price' && (
                        <form onSubmit={(e) => { e.preventDefault(); onChange({ ...state, price: price.price }); }}>
                            <PriceInputs s={price} setS={setPrice} idPrefix="side-price" />
                            <button type="submit" className="mt-2 w-full h-9 rounded-lg bg-raised border border-border text-text-primary text-sm hover:bg-border transition-colors">Terapkan harga</button>
                        </form>
                    )}
                </Section>
            ))}

            <button type="button" onClick={() => onChange(emptyFilters(state))} className="mt-4 w-full border border-border text-text-secondary text-sm py-2.5 rounded-lg hover:border-text-secondary hover:text-text-primary transition-colors">
                Reset filter
            </button>
        </div>
    );
}

function Section({ title, children }) {
    return (
        <details open className="group border-t border-border py-3 first-of-type:border-t-0 first-of-type:pt-0">
            <summary className="flex items-center justify-between cursor-pointer list-none text-text-primary text-sm font-medium mb-2 [&::-webkit-details-marker]:hidden">
                {title}
                <svg className="w-4 h-4 text-text-secondary transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            {children}
        </details>
    );
}
