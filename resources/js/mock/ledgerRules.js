// Buku besar rules with no db import, so seed.js, the db.js migration and lib/ledger.js can all use them.
// Amounts are whole rupiah. An entry moves money in or out of one account (rekening).

export const ACCOUNT_TYPES = { cash: 'Kas tunai', bank: 'Bank', ewallet: 'E-wallet' };

// Categories offered for manual entries. Automatic ones use Penjualan, Refund, Koreksi, Pembelian stok and Transfer.
export const CATEGORIES = {
    in: ['Penjualan', 'Setoran modal', 'Pendapatan lain', 'Koreksi'],
    out: ['Pembelian stok', 'Gaji', 'Sewa', 'Listrik & internet', 'Operasional', 'Penarikan pemilik', 'Refund', 'Koreksi', 'Lainnya'],
};

/** The active account that receives a payment method (cash -> Kas Toko etc.), or null. */
export const accountForMethod = (accounts, method) =>
    accounts.find((a) => a.status === 'active' && (a.payment_methods ?? []).includes(method)) ?? null;

/** Shop-clock calendar date of an ISO timestamp: YYYY-MM-DD */
export const localDay = (iso) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Next number for a day: BB-20261204-0001 (highest of that day + 1, so deletions never cause duplicates) */
export function entryNumber(entries, date, prefix = 'BB') {
    const head = `${prefix}-${date.replaceAll('-', '')}-`;
    const max = Math.max(0, ...entries.map((e) => (e.entry_number?.startsWith(head) ? Number(e.entry_number.slice(head.length)) : 0)));
    return `${head}${String(max + 1).padStart(4, '0')}`;
}

/** Ledger fields for an order's money moving: 'paid' (in), 'refund' or 'unpaid' (out again). */
export function orderEntryData(order, account_id, kind, entry_date) {
    const base = {
        account_id, entry_date, amount: Number(order.grand_total),
        reference_type: 'order', reference_id: order.id, reference_number: order.order_number,
    };
    if (kind === 'paid') {
        return { ...base, direction: 'in', category: 'Penjualan', description: `${order.source === 'pos' ? 'Penjualan POS' : 'Pembayaran pesanan'} ${order.order_number}` };
    }
    if (kind === 'refund') return { ...base, direction: 'out', category: 'Refund', description: `Refund ${order.order_number}` };
    return { ...base, direction: 'out', category: 'Koreksi', description: `Koreksi: ${order.order_number} batal lunas` };
}

/** One "in" entry per paid order: the seed, and the v4 migration for orders saved before the ledger existed. */
export function backfillOrderEntries(orders, accounts) {
    const out = [];
    [...orders]
        .filter((o) => o.payment_status === 'paid')
        .sort((a, b) => (a.paid_at ?? a.created_at ?? '').localeCompare(b.paid_at ?? b.created_at ?? ''))
        .forEach((o) => {
            const account = accountForMethod(accounts, o.payment_method);
            if (!account) return;
            const at = o.paid_at ?? o.created_at;
            const data = orderEntryData(o, account.id, 'paid', localDay(at));
            out.push({ ...data, id: out.length + 1, entry_number: entryNumber(out, data.entry_date), staff_id: null, staff_name: 'Sistem', created_at: at, updated_at: at });
        });
    return out;
}

/** Balance per account id: opening balance + in − out over all entries. */
export function balances(accounts, entries) {
    const b = Object.fromEntries(accounts.map((a) => [a.id, Number(a.opening_balance) || 0]));
    entries.forEach((e) => {
        if (e.account_id in b) b[e.account_id] += e.direction === 'in' ? e.amount : -e.amount;
    });
    return b;
}
