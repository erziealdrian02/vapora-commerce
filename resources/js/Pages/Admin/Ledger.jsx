import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { db, useTable } from '@/mock/db';
import { useAlert } from '@/Contexts/AlertContext';
import AdminDialog, { ConfirmDelete, DialogActions, RowActions, inputClass, labelClass } from '@/Components/AdminDialog';
import { PAYMENT_METHODS } from '@/Components/PosReceipt';
import { ACCOUNT_TYPES, CATEGORIES, balances } from '@/mock/ledgerRules';
import { addEntry, postTransfer, removeEntry } from '@/lib/ledger';
import { rupiah } from '@/lib/money';
import { today } from '@/lib/format';

const MAX_AMOUNT = 10000000000;
const signed = (e) => (e.direction === 'in' ? e.amount : -e.amount);
const byTime = (a, b) => a.entry_date.localeCompare(b.entry_date) || (a.created_at ?? '').localeCompare(b.created_at ?? '') || a.id - b.id;
/** Whole rupiah above 0, or null */
const parseAmount = (v) => {
    const n = Number(v);
    return v !== '' && Number.isInteger(n) && n > 0 && n <= MAX_AMOUNT ? n : null;
};
const sourceLink = (e) => ({
    order: `/admin/orders?open=${e.reference_id}`,
    stock_receipt: `/admin/restock/history?open=${e.reference_id}`,
}[e.reference_type] ?? null);
const fmtShort = (ymd) => new Date(`${ymd}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const chip = (active) => `px-3 h-8 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${active ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-dark border-border text-text-secondary hover:text-text-primary'}`;
const btnGhost = 'h-10 px-4 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors whitespace-nowrap';
const btnPrimary = 'h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-hover transition-colors whitespace-nowrap';

export default function Ledger() {
    const accounts = useTable('accounts');
    const entries = useTable('ledger_entries');
    const staff = usePage().props.auth.user;
    const { showAlert } = useAlert();

    // ?account=<id> (from Riwayat Restock) opens filtered to that account
    const [accountId, setAccountId] = useState(() => Number(new URLSearchParams(window.location.search).get('account')) || null);
    const [from, setFrom] = useState(() => `${today().slice(0, 8)}01`);
    const [to, setTo] = useState(today);
    const [dir, setDir] = useState('all');
    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState(null); // null = closed, {} = new entry, row = edit
    const [transfer, setTransfer] = useState(false);
    const [manage, setManage] = useState(false);
    const [toDelete, setToDelete] = useState(null);

    const bal = balances(accounts, entries);
    const scope = accountId ? accounts.filter((a) => a.id === accountId) : accounts;
    const inScope = entries.filter((e) => !accountId || e.account_id === accountId).sort(byTime);
    const start = from || '0000-00-00';
    const end = to || '9999-12-31';

    // Bank-statement style: balance at the start of the period, then a running balance per row
    const opening = scope.reduce((s, a) => s + (Number(a.opening_balance) || 0), 0)
        + inScope.filter((e) => e.entry_date < start).reduce((s, e) => s + signed(e), 0);
    let running = opening;
    const period = inScope.filter((e) => e.entry_date >= start && e.entry_date <= end).map((e) => ({ ...e, balance: (running += signed(e)) }));
    const closing = running;

    // Moving money between own accounts is neither income nor spending when looking at all accounts
    const counted = period.filter((e) => accountId || e.reference_type !== 'transfer');
    const totalIn = counted.filter((e) => e.direction === 'in').reduce((s, e) => s + e.amount, 0);
    const totalOut = counted.filter((e) => e.direction === 'out').reduce((s, e) => s + e.amount, 0);

    const q = query.trim().toLowerCase();
    const rows = period.filter((e) => (dir === 'all' || e.direction === dir)
        && (!q || [e.description, e.category, e.entry_number, e.reference_number].some((v) => v?.toLowerCase().includes(q))));
    const accountName = (id) => accounts.find((a) => a.id === id)?.name ?? 'Rekening terhapus';
    const scopeLabel = accountId ? accountName(accountId) : 'Semua rekening';

    return (
        <AdminLayout header="Buku Besar">
            <Head title="Admin - Buku Besar" />

            <AccountsOverview accounts={accounts} balances={bal} selected={accountId} onSelect={setAccountId} />

            <section className="bg-surface border border-border rounded-2xl">
                <div className="p-4 sm:p-5 border-b border-border space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">Mutasi · {scopeLabel}</h2>
                            <p className="text-xs text-text-muted mt-0.5">Penjualan dan pembayaran restock tercatat otomatis. Pengeluaran lain dicatat manual.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => setManage(true)} className={btnGhost}>Kelola rekening</button>
                            <button type="button" onClick={() => setTransfer(true)} className={btnGhost} disabled={accounts.filter((a) => a.status === 'active').length < 2}>Transfer</button>
                            <button type="button" onClick={() => setEditing({})} className={btnPrimary}>+ Catat transaksi</button>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-end gap-2">
                        <div>
                            <label htmlFor="lg-from" className="block text-xs text-text-muted mb-1">Dari</label>
                            <div className="w-36 sm:w-40"><input id="lg-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={inputClass} /></div>
                        </div>
                        <div>
                            <label htmlFor="lg-to" className="block text-xs text-text-muted mb-1">Sampai</label>
                            <div className="w-36 sm:w-40"><input id="lg-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={inputClass} /></div>
                        </div>
                        <div className="flex gap-1.5 h-10 items-center" role="group" aria-label="Arah">
                            {[['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar']].map(([k, l]) => (
                                <button key={k} type="button" aria-pressed={dir === k} onClick={() => setDir(k)} className={chip(dir === k)}>{l}</button>
                            ))}
                        </div>
                        <div className="w-full sm:w-56 sm:ml-auto">
                            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari keterangan / nomor" aria-label="Cari transaksi" className={inputClass} />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-border text-sm tabular-nums">
                    <Stat label={`Saldo awal${from ? ` ${fmtShort(from)}` : ''}`} value={rupiah(opening)} />
                    <Stat label={accountId ? 'Masuk' : 'Masuk (tanpa transfer)'} value={rupiah(totalIn)} className="text-emerald-400" />
                    <Stat label={accountId ? 'Keluar' : 'Keluar (tanpa transfer)'} value={rupiah(totalOut)} className="text-red-400" />
                    <Stat label={`Saldo akhir${to ? ` ${fmtShort(to)}` : ''}`} value={rupiah(closing)} className={closing < 0 ? 'text-red-400' : ''} />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[52rem]">
                        <thead>
                            <tr className="text-text-muted text-xs border-b border-border">
                                <th className="text-left font-medium py-2.5 px-4 sm:px-5">Tanggal</th>
                                <th className="text-left font-medium py-2.5 px-3">Keterangan</th>
                                {!accountId && <th className="text-left font-medium py-2.5 px-3">Rekening</th>}
                                <th className="text-right font-medium py-2.5 px-3">Masuk</th>
                                <th className="text-right font-medium py-2.5 px-3">Keluar</th>
                                <th className="text-right font-medium py-2.5 px-3">Saldo</th>
                                <th className="py-2.5 px-4 sm:px-5"><span className="sr-only">Aksi</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                            {rows.map((e) => {
                                const link = sourceLink(e);
                                return (
                                    <tr key={e.id}>
                                        <td className="py-2.5 px-4 sm:px-5 whitespace-nowrap">
                                            <div className="text-text-primary">{fmtShort(e.entry_date)}</div>
                                            <div className="text-text-muted text-xs font-mono">{e.entry_number}</div>
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <div className="text-text-primary">{e.description}</div>
                                            <div className="text-xs text-text-muted flex flex-wrap gap-x-2">
                                                <span className="px-1.5 rounded bg-raised text-text-secondary">{e.category}</span>
                                                {link
                                                    ? <Link href={link} className="text-primary hover:underline font-mono">{e.reference_number}</Link>
                                                    : e.reference_type === 'transfer' && <span className="font-mono">{e.reference_number}</span>}
                                                <span>{e.staff_name}</span>
                                            </div>
                                        </td>
                                        {!accountId && <td className="py-2.5 px-3 text-text-secondary whitespace-nowrap">{accountName(e.account_id)}</td>}
                                        <td className="py-2.5 px-3 text-right tabular-nums text-emerald-400 whitespace-nowrap">{e.direction === 'in' ? rupiah(e.amount) : ''}</td>
                                        <td className="py-2.5 px-3 text-right tabular-nums text-red-400 whitespace-nowrap">{e.direction === 'out' ? rupiah(e.amount) : ''}</td>
                                        <td className={`py-2.5 px-3 text-right tabular-nums whitespace-nowrap ${e.balance < 0 ? 'text-red-400' : 'text-text-primary'}`}>{rupiah(e.balance)}</td>
                                        <td className="py-2.5 px-4 sm:px-5 text-right">
                                            {e.reference_type === null ? (
                                                <RowActions onEdit={() => setEditing(e)} onDelete={() => setToDelete(e)} />
                                            ) : e.reference_type === 'transfer' ? (
                                                <button type="button" onClick={() => setToDelete(e)} className="text-xs text-text-secondary hover:text-red-400 px-2 py-1">Hapus transfer</button>
                                            ) : (
                                                <span className="text-xs text-text-muted" title="Dibuat otomatis. Ubah dari Pesanan List atau Riwayat Restock, atau catat koreksi manual">Otomatis</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {rows.length === 0 && (
                                <tr><td colSpan={7} className="py-12 text-center text-text-secondary">{period.length ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi di periode ini'}</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <EntryDialog
                key={editing ? editing.id ?? 'new' : 'closed'}
                entry={editing}
                accounts={accounts}
                defaultAccountId={accountId}
                onClose={() => setEditing(null)}
                onSave={(data) => {
                    if (editing?.id) {
                        db.update('ledger_entries', editing.id, data);
                        showAlert('Transaksi diperbarui');
                    } else {
                        const row = addEntry(data, staff);
                        showAlert(`${row.entry_number}: ${data.direction === 'in' ? 'masuk' : 'keluar'} ${rupiah(data.amount)}`);
                    }
                    setEditing(null);
                }}
            />

            <TransferDialog
                key={transfer ? 'open' : 'closed'}
                show={transfer}
                accounts={accounts.filter((a) => a.status === 'active')}
                balances={bal}
                defaultFromId={accountId}
                onClose={() => setTransfer(false)}
                onSave={(data) => {
                    const ref = postTransfer(data, staff);
                    showAlert(`${ref}: ${rupiah(data.amount)} dari ${accountName(data.fromId)} ke ${accountName(data.toId)}`);
                    setTransfer(false);
                }}
            />

            <AccountsDialog show={manage} onClose={() => setManage(false)} accounts={accounts} entries={entries} balances={bal} showAlert={showAlert} />

            <ConfirmDelete
                item={toDelete && { ...toDelete, name: `${toDelete.entry_number} · ${toDelete.description}` }}
                label={toDelete?.reference_type === 'transfer' ? 'transfer' : 'transaksi'}
                note={toDelete?.reference_type === 'transfer' ? 'Kedua sisi transfer (keluar dan masuk) ikut terhapus.' : 'Saldo rekening ikut berubah.'}
                onClose={() => setToDelete(null)}
                onConfirm={(e) => { removeEntry(e); showAlert('Transaksi dihapus'); }}
            />
        </AdminLayout>
    );
}

/**
 * Total on the left, every account as a compact row (name · balance) on the right, so all balances are visible
 * at a glance from 1 to ~30 accounts. Rows flow down then across (CSS columns); past ~6 rows per column the list scrolls.
 * Clicking the total or a row filters the mutations below.
 */
function AccountsOverview({ accounts, balances: bal, selected, onSelect }) {
    // Active accounts first, inactive ones at the end
    const list = [...accounts].sort((a, b) => (a.status === 'active' ? 0 : 1) - (b.status === 'active' ? 0 : 1));
    const total = Object.values(bal).reduce((s, v) => s + v, 0);
    const activeCount = accounts.filter((a) => a.status === 'active').length;
    return (
        <div className="grid lg:grid-cols-[16rem_1fr] gap-3 mb-6">
            <button
                type="button"
                onClick={() => onSelect(null)}
                aria-pressed={!selected}
                className={`text-left rounded-2xl border p-4 sm:p-5 flex flex-col transition-colors ${!selected ? 'border-primary/60 bg-primary/5' : 'border-border bg-surface hover:border-text-muted/40'}`}
            >
                <span className="text-sm font-medium text-text-primary">Semua rekening</span>
                <span className="text-xs text-text-muted">{activeCount} rekening aktif{accounts.length > activeCount ? ` · ${accounts.length - activeCount} nonaktif` : ''}</span>
                <span className={`mt-3 text-2xl font-semibold tabular-nums ${total < 0 ? 'text-red-400' : 'text-text-primary'}`}>{rupiah(total)}</span>
                <span className="hidden lg:block text-xs text-text-muted mt-auto pt-3">Pilih rekening di daftar untuk melihat mutasinya</span>
            </button>

            <div className="rounded-2xl border border-border bg-surface p-1.5 max-h-[19rem] overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:theme(colors.border)_transparent]">
                {list.length === 0 ? (
                    <p className="px-3 py-6 text-center text-sm text-text-secondary">Belum ada rekening. Tambah lewat "Kelola rekening".</p>
                ) : (
                    <ul className={`gap-x-1.5 ${list.length > 2 ? 'sm:columns-2' : ''} ${list.length > 6 ? '2xl:columns-3' : ''}`}>
                        {list.map((a) => {
                            const on = selected === a.id;
                            const b = bal[a.id] ?? 0;
                            return (
                                <li key={a.id} className="break-inside-avoid mb-0.5">
                                    <button
                                        type="button"
                                        onClick={() => onSelect(on ? null : a.id)}
                                        aria-pressed={on}
                                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${on ? 'bg-primary/10 ring-1 ring-primary/50' : 'hover:bg-raised'} ${a.status !== 'active' ? 'opacity-60' : ''}`}
                                    >
                                        <span className="min-w-0">
                                            <span className="block text-sm font-medium text-text-primary truncate">{a.name}</span>
                                            <span className="block text-xs text-text-muted truncate">
                                                {[ACCOUNT_TYPES[a.type], a.account_number, a.status !== 'active' && 'nonaktif'].filter(Boolean).join(' · ')}
                                            </span>
                                        </span>
                                        <span className={`text-sm font-semibold tabular-nums whitespace-nowrap ${b < 0 ? 'text-red-400' : 'text-text-primary'}`}>{rupiah(b)}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}

function Stat({ label, value, className = '' }) {
    return (
        <div className="px-4 sm:px-5 py-3 border-border [&:not(:last-child)]:border-r">
            <div className="text-xs text-text-muted">{label}</div>
            <div className={`font-semibold text-text-primary ${className}`}>{value}</div>
        </div>
    );
}

/** Manual money in or out. `entry`: null = closed, {} = new, a row = edit. */
function EntryDialog({ entry, accounts, defaultAccountId, onClose, onSave }) {
    const choosable = accounts.filter((a) => a.status === 'active' || a.id === entry?.account_id);
    const [form, setForm] = useState(() => (entry?.id
        ? { ...entry, amount: String(entry.amount), account_id: String(entry.account_id) }
        : { entry_date: today(), account_id: String(defaultAccountId ?? choosable[0]?.id ?? ''), direction: 'out', amount: '', category: CATEGORIES.out[0], description: '' }));
    const [error, setError] = useState('');
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const setDirection = (direction) => setForm({ ...form, direction, category: CATEGORIES[direction].includes(form.category) ? form.category : CATEGORIES[direction][0] });

    const submit = (e) => {
        e.preventDefault();
        const amount = parseAmount(form.amount);
        if (!form.account_id) return setError('Pilih rekening');
        if (!amount) return setError('Jumlah harus rupiah bulat lebih dari 0');
        if (!form.entry_date) return setError('Tanggal wajib diisi');
        if (form.entry_date > today()) return setError('Tanggal tidak boleh di masa depan');
        if (!form.description.trim()) return setError('Keterangan wajib diisi');
        onSave({
            entry_date: form.entry_date, account_id: Number(form.account_id), direction: form.direction,
            amount, category: form.category, description: form.description.trim(),
        });
    };

    return (
        <AdminDialog show={!!entry} onClose={onClose} title={entry?.id ? `Edit ${entry.entry_number}` : 'Catat transaksi'}>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-1 p-1 bg-dark border border-border rounded-xl" role="group" aria-label="Jenis">
                    {[['in', 'Uang masuk'], ['out', 'Uang keluar']].map(([k, l]) => (
                        <button
                            key={k}
                            type="button"
                            aria-pressed={form.direction === k}
                            onClick={() => setDirection(k)}
                            className={`h-9 rounded-lg text-sm font-medium transition-colors ${form.direction === k ? (k === 'in' ? 'bg-emerald-400/15 text-emerald-400' : 'bg-red-400/15 text-red-400') : 'text-text-secondary hover:text-text-primary'}`}
                        >
                            {l}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="le-date" className={labelClass}>Tanggal</label><input id="le-date" type="date" max={today()} value={form.entry_date} onChange={set('entry_date')} className={inputClass} /></div>
                    <div><label htmlFor="le-amount" className={labelClass}>Jumlah (Rp)</label><input id="le-amount" type="number" min="1" step="1" inputMode="numeric" value={form.amount} onChange={set('amount')} className={`${inputClass} tabular-nums`} autoFocus /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="le-acc" className={labelClass}>Rekening</label>
                        <select id="le-acc" value={form.account_id} onChange={set('account_id')} className={inputClass}>
                            {choosable.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="le-cat" className={labelClass}>Kategori</label>
                        <select id="le-cat" value={form.category} onChange={set('category')} className={inputClass}>
                            {CATEGORIES[form.direction].map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>
                <div><label htmlFor="le-desc" className={labelClass}>Keterangan</label><input id="le-desc" value={form.description} onChange={set('description')} placeholder={form.direction === 'in' ? 'Setoran modal awal bulan' : 'Bayar listrik Desember'} className={inputClass} /></div>
                {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                <DialogActions onCancel={onClose} submitLabel={entry?.id ? 'Simpan perubahan' : 'Simpan'} />
            </form>
        </AdminDialog>
    );
}

function TransferDialog({ show, accounts, balances: bal, defaultFromId, onClose, onSave }) {
    const firstFrom = accounts.find((a) => a.id === defaultFromId) ?? accounts[0];
    const [form, setForm] = useState({
        fromId: String(firstFrom?.id ?? ''), toId: String(accounts.find((a) => a.id !== firstFrom?.id)?.id ?? ''),
        amount: '', entry_date: today(), description: '',
    });
    const [error, setError] = useState('');
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const submit = (e) => {
        e.preventDefault();
        const amount = parseAmount(form.amount);
        if (!form.fromId || !form.toId || form.fromId === form.toId) return setError('Pilih dua rekening yang berbeda');
        if (!amount) return setError('Jumlah harus rupiah bulat lebih dari 0');
        if (!form.entry_date || form.entry_date > today()) return setError('Tanggal wajib diisi dan tidak boleh di masa depan');
        onSave({ fromId: Number(form.fromId), toId: Number(form.toId), amount, entry_date: form.entry_date, description: form.description.trim() });
    };

    return (
        <AdminDialog show={show} onClose={onClose} title="Transfer antar rekening">
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                    {[['fromId', 'Dari'], ['toId', 'Ke']].map(([k, l]) => (
                        <div key={k}>
                            <label htmlFor={`tr-${k}`} className={labelClass}>{l}</label>
                            <select id={`tr-${k}`} value={form[k]} onChange={set(k)} className={inputClass}>
                                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </select>
                            <p className="text-xs text-text-muted mt-1 tabular-nums">Saldo {rupiah(bal[Number(form[k])] ?? 0)}</p>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="tr-amount" className={labelClass}>Jumlah (Rp)</label><input id="tr-amount" type="number" min="1" step="1" inputMode="numeric" value={form.amount} onChange={set('amount')} className={`${inputClass} tabular-nums`} autoFocus /></div>
                    <div><label htmlFor="tr-date" className={labelClass}>Tanggal</label><input id="tr-date" type="date" max={today()} value={form.entry_date} onChange={set('entry_date')} className={inputClass} /></div>
                </div>
                <div><label htmlFor="tr-desc" className={labelClass}>Keterangan (opsional)</label><input id="tr-desc" value={form.description} onChange={set('description')} placeholder="Setor kas ke bank" className={inputClass} /></div>
                {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                <DialogActions onCancel={onClose} submitLabel="Transfer" />
            </form>
        </AdminDialog>
    );
}

const emptyAccount = { name: '', type: 'bank', account_number: '', opening_balance: '0', payment_methods: [], status: 'active', note: '' };

/** List of accounts plus an add/edit form. A payment method belongs to one account, so sales always land in one place. */
function AccountsDialog({ show, onClose, accounts, entries, balances: bal, showAlert }) {
    const [form, setForm] = useState(null); // null = list, object = add/edit form
    const [error, setError] = useState('');
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
    const close = () => { setForm(null); setError(''); onClose(); };
    const used = (id) => entries.some((e) => e.account_id === id);

    const toggleMethod = (m) => setForm({ ...form, payment_methods: form.payment_methods.includes(m) ? form.payment_methods.filter((x) => x !== m) : [...form.payment_methods, m] });

    const submit = (e) => {
        e.preventDefault();
        const name = form.name.trim();
        const opening = form.opening_balance === '' ? 0 : Number(form.opening_balance);
        if (!name) return setError('Nama rekening wajib diisi');
        if (accounts.some((a) => a.id !== form.id && a.name.toLowerCase() === name.toLowerCase())) return setError(`Rekening "${name}" sudah ada`);
        if (!Number.isInteger(opening)) return setError('Saldo awal harus rupiah bulat');
        const row = {
            name, type: form.type, account_number: form.account_number.trim() || null, opening_balance: opening,
            payment_methods: form.status === 'active' ? form.payment_methods : [], status: form.status, note: form.note.trim() || null,
        };
        // Take the chosen payment methods away from other accounts
        const moved = [];
        accounts.filter((a) => a.id !== form.id).forEach((a) => {
            const keep = (a.payment_methods ?? []).filter((m) => !row.payment_methods.includes(m));
            if (keep.length !== (a.payment_methods ?? []).length) {
                db.update('accounts', a.id, { payment_methods: keep });
                moved.push(a.name);
            }
        });
        if (form.id) db.update('accounts', form.id, row);
        else db.insert('accounts', row);
        showAlert(`Rekening ${name} ${form.id ? 'diperbarui' : 'ditambahkan'}${moved.length ? ` · metode pembayaran dipindah dari ${moved.join(', ')}` : ''}`);
        setForm(null);
        setError('');
    };

    return (
        <AdminDialog show={show} onClose={close} title={form ? (form.id ? `Edit ${form.name || 'rekening'}` : 'Rekening baru') : 'Kelola rekening'} wide>
            {!form ? (
                <>
                    <ul className="divide-y divide-border/60 border border-border rounded-xl">
                        {accounts.map((a) => (
                            <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                                <div className="flex-1 min-w-[12rem]">
                                    <div className="text-sm text-text-primary font-medium">{a.name}{a.status !== 'active' && <span className="ml-2 text-xs text-text-muted">nonaktif</span>}</div>
                                    <div className="text-xs text-text-muted">
                                        {[ACCOUNT_TYPES[a.type], a.account_number].filter(Boolean).join(' · ')}
                                        {(a.payment_methods ?? []).length > 0 && ` · menerima ${a.payment_methods.map((m) => PAYMENT_METHODS[m] ?? m).join(', ')}`}
                                    </div>
                                </div>
                                <div className="text-sm tabular-nums text-text-primary">{rupiah(bal[a.id] ?? 0)}</div>
                                <div className="flex gap-1">
                                    <button type="button" onClick={() => setForm({ ...emptyAccount, ...a, account_number: a.account_number ?? '', opening_balance: String(a.opening_balance ?? 0), note: a.note ?? '', payment_methods: a.payment_methods ?? [] })} className="text-xs text-text-secondary hover:text-primary px-2 py-1">Edit</button>
                                    {used(a.id) ? (
                                        a.status === 'active' && <button type="button" onClick={() => { db.update('accounts', a.id, { status: 'inactive', payment_methods: [] }); showAlert(`${a.name} dinonaktifkan`); }} className="text-xs text-text-secondary hover:text-amber-400 px-2 py-1">Nonaktifkan</button>
                                    ) : (
                                        <button type="button" onClick={() => { db.remove('accounts', a.id); showAlert(`${a.name} dihapus`); }} className="text-xs text-text-secondary hover:text-red-400 px-2 py-1">Hapus</button>
                                    )}
                                </div>
                            </li>
                        ))}
                        {accounts.length === 0 && <li className="px-4 py-6 text-center text-sm text-text-secondary">Belum ada rekening</li>}
                    </ul>
                    <p className="text-xs text-text-muted mt-3">Rekening yang sudah punya transaksi tidak bisa dihapus, hanya dinonaktifkan, supaya riwayatnya tetap utuh.</p>
                    <div className="flex justify-between gap-3 mt-5">
                        <button type="button" onClick={close} className={btnGhost}>Tutup</button>
                        <button type="button" onClick={() => setForm({ ...emptyAccount })} className={btnPrimary}>+ Rekening baru</button>
                    </div>
                </>
            ) : (
                <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
                    <div><label htmlFor="ac-name" className={labelClass}>Nama</label><input id="ac-name" autoFocus value={form.name} onChange={set('name')} placeholder="Bank Mandiri" className={inputClass} /></div>
                    <div>
                        <label htmlFor="ac-type" className={labelClass}>Jenis</label>
                        <select id="ac-type" value={form.type} onChange={set('type')} className={inputClass}>
                            {Object.entries(ACCOUNT_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                    </div>
                    <div><label htmlFor="ac-no" className={labelClass}>No. rekening (opsional)</label><input id="ac-no" value={form.account_number} onChange={set('account_number')} className={`${inputClass} font-mono`} /></div>
                    <div>
                        <label htmlFor="ac-open" className={labelClass}>Saldo awal (Rp)</label>
                        <input id="ac-open" type="number" step="1" inputMode="numeric" value={form.opening_balance} onChange={set('opening_balance')} className={`${inputClass} tabular-nums`} />
                    </div>
                    <fieldset className="sm:col-span-2">
                        <legend className={labelClass}>Penjualan yang masuk ke rekening ini</legend>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(PAYMENT_METHODS).map(([m, l]) => {
                                const owner = accounts.find((a) => a.id !== form.id && (a.payment_methods ?? []).includes(m));
                                return (
                                    <label key={m} className={`flex items-center gap-2 px-3 h-9 rounded-lg border text-sm cursor-pointer ${form.payment_methods.includes(m) ? 'border-primary/40 bg-primary/10 text-text-primary' : 'border-border text-text-secondary'}`}>
                                        <input type="checkbox" className="rounded border-border bg-dark text-primary focus:ring-primary" checked={form.payment_methods.includes(m)} onChange={() => toggleMethod(m)} disabled={form.status !== 'active'} />
                                        {l}
                                        {owner && !form.payment_methods.includes(m) && <span className="text-xs text-text-muted">({owner.name})</span>}
                                    </label>
                                );
                            })}
                        </div>
                        <p className="text-xs text-text-muted mt-1.5">Satu metode hanya masuk ke satu rekening. Mencentang metode milik rekening lain akan memindahkannya ke sini.</p>
                    </fieldset>
                    <div>
                        <label htmlFor="ac-status" className={labelClass}>Status</label>
                        <select id="ac-status" value={form.status} onChange={set('status')} className={inputClass}>
                            <option value="active">Aktif</option>
                            <option value="inactive">Nonaktif</option>
                        </select>
                    </div>
                    <div><label htmlFor="ac-note" className={labelClass}>Catatan (opsional)</label><input id="ac-note" value={form.note} onChange={set('note')} className={inputClass} /></div>
                    {error && <p className="sm:col-span-2 text-sm text-red-400" role="alert">{error}</p>}
                    <div className="sm:col-span-2 flex justify-end gap-3">
                        <button type="button" onClick={() => { setForm(null); setError(''); }} className={btnGhost}>Kembali</button>
                        <button type="submit" className={btnPrimary}>{form.id ? 'Simpan perubahan' : 'Tambah rekening'}</button>
                    </div>
                </form>
            )}
        </AdminDialog>
    );
}
