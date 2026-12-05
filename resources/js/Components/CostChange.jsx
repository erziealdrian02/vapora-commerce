import { rupiah } from '@/lib/money';

/** "naik Rp 2.000" / "turun Rp 1.000" against the previous price; nothing when unchanged or unknown. */
export default function CostChange({ now, before, className = '' }) {
    if (now == null || before == null || now === before) return null;
    const up = now > before;
    return <span className={`${up ? 'text-amber-400' : 'text-emerald-400'} ${className}`}>{up ? 'naik' : 'turun'} {rupiah(Math.abs(now - before))}</span>;
}
