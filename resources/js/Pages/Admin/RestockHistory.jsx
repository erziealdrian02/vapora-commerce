import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { useTable } from '@/mock/db';
import { inputClass } from '@/Components/AdminDialog';
import { fmtDay, fmtTime, num } from '@/lib/format';
import { rupiah } from '@/lib/money';
import CostChange from '@/Components/CostChange';

export default function RestockHistory() {
    const receipts = useTable('stock_receipts');
    const accounts = useTable('accounts');
    const [dayFilter, setDayFilter] = useState('');
    // ?open=<id> after saving a restock, so the new receipt is shown expanded
    const [openId, setOpenId] = useState(() => Number(new URLSearchParams(window.location.search).get('open')) || null);

    // Grouped per day, newest first
    const shown = receipts.filter((r) => !dayFilter || r.received_at === dayFilter);
    const days = [...new Set(shown.map((r) => r.received_at))].sort().reverse().map((d) => {
        const list = shown.filter((r) => r.received_at === d).sort((a, b) => b.created_at.localeCompare(a.created_at));
        return {
            day: d,
            list,
            units: list.reduce((s, r) => s + r.total_quantity, 0),
            kinds: new Set(list.flatMap((r) => r.items.map((i) => i.product_id))).size,
        };
    });

    return (
        <AdminLayout header="Riwayat Restock">
            <Head title="Admin - Riwayat Restock" />

            <section className="bg-surface border border-border rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                    <div>
                        <h2 className="text-base font-semibold text-text-primary">Barang masuk per hari</h2>
                        <p className="text-xs text-text-muted mt-0.5 tabular-nums">{receipts.length} restock tercatat</p>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                        <div>
                            <label htmlFor="rs-day" className="block text-xs text-text-muted mb-1">Tanggal</label>
                            <div className="w-40"><input id="rs-day" type="date" value={dayFilter} onChange={(e) => setDayFilter(e.target.value)} className={inputClass} /></div>
                        </div>
                        {dayFilter && <button type="button" onClick={() => setDayFilter('')} className="h-10 px-3 rounded-lg text-sm text-text-secondary hover:text-text-primary">Semua</button>}
                        <Link href="/admin/restock" className="h-10 px-4 inline-flex items-center rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors">+ Restock baru</Link>
                    </div>
                </div>

                <div className="space-y-6">
                    {days.map(({ day, list, units, kinds }) => (
                        <div key={day}>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 mb-2 border-b border-border">
                                <h3 className="text-sm font-medium text-text-primary capitalize">{fmtDay(day)}</h3>
                                <p className="text-xs text-text-secondary tabular-nums">
                                    <span className="text-emerald-400 font-semibold text-sm">+{num(units)} unit</span> · {kinds} jenis barang · {list.length} restock
                                </p>
                            </div>
                            <div className="space-y-2">
                                {list.map((r) => {
                                    const open = openId === r.id;
                                    return (
                                        <div key={r.id} className={`border rounded-xl bg-dark/50 ${open ? 'border-text-muted/40' : 'border-border'}`}>
                                            <button
                                                type="button"
                                                onClick={() => setOpenId(open ? null : r.id)}
                                                aria-expanded={open}
                                                aria-controls={`rs-panel-${r.id}`}
                                                className="w-full text-left px-4 py-3 flex items-center gap-3"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-center gap-x-2">
                                                        <span className="font-mono text-sm font-semibold text-text-primary whitespace-nowrap">{r.receipt_number}</span>
                                                        <span className="text-xs text-text-muted whitespace-nowrap">{fmtTime(r.created_at)} · {r.staff_name}</span>
                                                    </div>
                                                    {r.note && <p className="text-xs text-text-secondary mt-0.5 truncate">{r.note}</p>}
                                                </div>
                                                <div className="text-right shrink-0 tabular-nums">
                                                    <div className="text-sm font-semibold text-emerald-400">+{num(r.total_quantity)}</div>
                                                    <div className="text-xs text-text-muted">{r.items.length} barang{r.total_cost != null ? ` · ${rupiah(r.total_cost)}` : ''}</div>
                                                </div>
                                                <svg className={`w-4 h-4 text-text-secondary shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                            </button>
                                            {open && (
                                                <div id={`rs-panel-${r.id}`} className="border-t border-border px-4 py-2">
                                                    <table className="w-full text-sm">
                                                        <thead>
                                                            <tr className="text-xs text-text-muted">
                                                                <th className="text-left font-medium py-1.5">Barang</th>
                                                                <th className="text-left font-medium py-1.5">SKU</th>
                                                                <th className="text-right font-medium py-1.5">Masuk</th>
                                                                <th className="text-right font-medium py-1.5 pl-3">Harga beli /unit</th>
                                                                <th className="text-right font-medium py-1.5">Stok</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-border/60">
                                                            {r.items.map((i) => (
                                                                <tr key={i.product_id}>
                                                                    <td className="py-1.5 text-text-primary">{i.product_name}</td>
                                                                    <td className="py-1.5 text-text-muted font-mono text-xs">{i.sku ?? '-'}</td>
                                                                    <td className="py-1.5 text-right text-emerald-400 tabular-nums">+{num(i.quantity)}</td>
                                                                    <td className="py-1.5 pl-3 text-right tabular-nums whitespace-nowrap">
                                                                        {i.unit_cost != null ? (
                                                                            <>
                                                                                <span className="text-text-primary">{rupiah(i.unit_cost)}</span>
                                                                                <CostChange now={i.unit_cost} before={i.cost_before} className="block text-xs" />
                                                                            </>
                                                                        ) : <span className="text-text-muted">-</span>}
                                                                    </td>
                                                                    <td className="py-1.5 text-right text-text-secondary tabular-nums whitespace-nowrap">{num(i.stock_before)} → <span className="text-text-primary">{num(i.stock_after)}</span></td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                    {r.total_cost != null && (
                                                        <p className="text-xs text-text-secondary py-2 border-t border-border/60 mt-1 tabular-nums">
                                                            Total harga beli <span className="text-text-primary font-medium">{rupiah(r.total_cost)}</span>
                                                            {' · '}
                                                            {r.paid_account_id
                                                                ? <>dibayar dari <Link href={`/admin/ledger?account=${r.paid_account_id}`} className="text-primary hover:underline">{accounts.find((a) => a.id === r.paid_account_id)?.name ?? 'rekening terhapus'}</Link></>
                                                                : 'tidak dicatat di buku besar'}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                    {days.length === 0 && (
                        <p className="py-12 text-center text-sm text-text-secondary">{dayFilter ? `Tidak ada barang masuk pada ${fmtDay(dayFilter)}` : 'Belum ada restock'}</p>
                    )}
                </div>
            </section>
        </AdminLayout>
    );
}
