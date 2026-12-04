import { useEffect, useState } from 'react';
import { MONTHS_LONG, addDays, addMonths, dayCount, formatRange, minFrom, weekday } from '@/lib/sales';

const WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function useMedia(query) {
    const [match, setMatch] = useState(() => window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const on = () => setMatch(mq.matches);
        mq.addEventListener('change', on);
        return () => mq.removeEventListener('change', on);
    }, [query]);
    return match;
}

const monthStart = (s) => `${s.slice(0, 8)}01`;

function NavButton({ label, disabled, onClick, d }) {
    return (
        <button
            type="button"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="w-8 h-8 grid place-items-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-raised disabled:opacity-30 disabled:pointer-events-none"
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} /></svg>
        </button>
    );
}

/** Calendar range picker. Dates are 'YYYY-MM-DD'; nothing after `max` (today) can be picked. */
export default function DateRangePicker({ from, to, max, onApply, onCancel }) {
    const two = useMedia('(min-width: 640px)');
    const min = minFrom(max);
    const [start, setStart] = useState(from);
    const [end, setEnd] = useState(to);
    const [hover, setHover] = useState(null);
    // Rightmost visible month; desktop also shows the month before it
    const [view, setView] = useState(monthStart(to ?? max));
    const months = two ? [addMonths(view, -1), view] : [view];

    const pick = (d) => {
        if (!start || end) {
            setStart(d);
            setEnd(null);
        } else if (d < start) {
            setStart(d);
        } else {
            setEnd(d);
        }
    };

    const lo = start;
    const hi = end ?? (start && hover && hover >= start ? hover : start);

    return (
        <div className="p-2 sm:p-3">
            <div className="flex gap-6" onPointerLeave={() => setHover(null)}>
                {months.map((first, idx) => {
                    const offset = (weekday(first) + 6) % 7; // Monday first
                    const length = dayCount(first, addDays(addMonths(first, 1), -1));
                    const [y, m] = first.split('-').map(Number);
                    return (
                        <div key={first} className="w-[17rem]">
                            <div className="flex items-center justify-between mb-2">
                                {idx === 0 ? (
                                    <NavButton label="Bulan sebelumnya" disabled={first <= monthStart(min)} onClick={() => setView(addMonths(view, -1))} d="M15 19l-7-7 7-7" />
                                ) : <span className="w-8" />}
                                <span className="text-sm font-semibold text-text-primary">{MONTHS_LONG[m - 1]} {y}</span>
                                {idx === months.length - 1 ? (
                                    <NavButton label="Bulan berikutnya" disabled={view >= monthStart(max)} onClick={() => setView(addMonths(view, 1))} d="M9 5l7 7-7 7" />
                                ) : <span className="w-8" />}
                            </div>
                            <div className="grid grid-cols-7 text-center text-[11px] text-text-muted mb-1">
                                {WEEK.map((w) => <div key={w} className="py-1">{w}</div>)}
                            </div>
                            <div className="grid grid-cols-7 gap-y-1">
                                {Array.from({ length: offset }, (_, i) => <div key={`b${i}`} />)}
                                {Array.from({ length }, (_, i) => {
                                    const d = addDays(first, i);
                                    const disabled = d > max || d < min;
                                    const edge = d === lo || d === hi;
                                    const inside = lo && hi && d > lo && d < hi;
                                    return (
                                        <button
                                            key={d}
                                            type="button"
                                            disabled={disabled}
                                            aria-pressed={edge || inside ? true : false}
                                            aria-label={`${i + 1} ${MONTHS_LONG[m - 1]} ${y}`}
                                            onClick={() => pick(d)}
                                            onPointerEnter={() => setHover(d)}
                                            className={`h-9 text-xs tabular-nums transition-colors ${
                                                edge ? 'bg-primary text-on-primary font-semibold rounded-lg'
                                                : inside ? 'bg-primary/15 text-text-primary'
                                                : disabled ? 'text-text-muted/40 cursor-not-allowed'
                                                : 'text-text-secondary rounded-lg hover:bg-raised hover:text-text-primary'
                                            } ${d === max && !edge ? 'underline underline-offset-4' : ''}`}
                                        >
                                            {i + 1}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-border">
                <span className="text-xs text-text-secondary tabular-nums">
                    {start ? (end ? formatRange(start, end) : `${formatRange(start, start)} – pilih tanggal akhir`) : 'Pilih tanggal awal'}
                </span>
                <div className="flex gap-2 ml-auto">
                    <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-raised">
                        Batal
                    </button>
                    <button
                        type="button"
                        disabled={!start}
                        onClick={() => onApply(start, end ?? start)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-40"
                    >
                        Terapkan
                    </button>
                </div>
            </div>
        </div>
    );
}
