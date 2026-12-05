// Writes to the buku besar (ledger_entries) and the price history. Pages call these instead of db.insert,
// so numbering and the automatic entries from orders and restocks follow one set of rules.
import { db } from '@/mock/db';
import { accountForMethod, entryNumber, localDay, orderEntryData } from '@/mock/ledgerRules';

const who = (staff) => ({ staff_id: staff?.id ?? null, staff_name: staff?.name ?? 'Admin' });

/** Manual or automatic entry. data: { account_id, direction, amount, category, description, entry_date, reference_* } */
export function addEntry(data, staff) {
    return db.insert('ledger_entries', {
        reference_type: null, reference_id: null, reference_number: null,
        ...data,
        entry_number: entryNumber(db.all('ledger_entries'), data.entry_date),
        ...who(staff),
    });
}

/**
 * Money effect of an order's payment status changing from `from` to `to`.
 * Returns the new entry, null when no money moves, or false when no active account takes this payment method.
 * Money leaving again (refund, or "lunas" undone) goes out of the account it came into.
 */
export function postOrderPayment(order, from, to, staff) {
    if ((from === 'paid') === (to === 'paid')) return null;
    const date = localDay(new Date().toISOString());
    if (to === 'paid') {
        const account = accountForMethod(db.all('accounts'), order.payment_method);
        return account ? addEntry(orderEntryData(order, account.id, 'paid', date), staff) : false;
    }
    const cameIn = db.all('ledger_entries').filter((e) => e.reference_type === 'order' && e.reference_id === order.id && e.direction === 'in').pop();
    const accountId = cameIn?.account_id ?? accountForMethod(db.all('accounts'), order.payment_method)?.id;
    if (!accountId) return false;
    return addEntry(orderEntryData(order, accountId, to === 'refunded' ? 'refund' : 'unpaid', date), staff);
}

/** Restock paid from an account: one "Pembelian stok" entry for the receipt's total purchase price. */
export function postRestockPayment(receipt, accountId, staff) {
    return addEntry({
        account_id: accountId, direction: 'out', amount: receipt.total_cost, category: 'Pembelian stok',
        description: `Restock ${receipt.receipt_number}${receipt.note ? ` · ${receipt.note}` : ''}`,
        entry_date: receipt.received_at,
        reference_type: 'stock_receipt', reference_id: receipt.id, reference_number: receipt.receipt_number,
    }, staff);
}

/** Moving money between two accounts: an "out" and an "in" entry sharing one TRF number. */
export function postTransfer({ fromId, toId, amount, entry_date, description }, staff) {
    const accounts = db.all('accounts');
    const name = (id) => accounts.find((a) => a.id === id)?.name ?? 'rekening';
    const ref = entryNumber(db.all('ledger_entries').map((e) => ({ entry_number: e.reference_type === 'transfer' ? e.reference_number : null })), entry_date, 'TRF');
    const common = { amount, entry_date, category: 'Transfer', reference_type: 'transfer', reference_id: null, reference_number: ref };
    addEntry({ ...common, account_id: fromId, direction: 'out', description: description || `Transfer ke ${name(toId)}` }, staff);
    addEntry({ ...common, account_id: toId, direction: 'in', description: description || `Transfer dari ${name(fromId)}` }, staff);
    return ref;
}

/** Delete an entry; a transfer takes its other half with it. */
export function removeEntry(entry) {
    const ids = entry.reference_type === 'transfer'
        ? db.all('ledger_entries').filter((e) => e.reference_type === 'transfer' && e.reference_number === entry.reference_number).map((e) => e.id)
        : [entry.id];
    ids.forEach((id) => db.remove('ledger_entries', id));
}

/** One row per changed price field. field: 'price' | 'original_price' | 'cost_price'; source: 'edit' | 'restock'. */
export function logPriceChange({ product, field, oldValue, newValue, source, reference }, staff) {
    const norm = (v) => (v === '' || v == null ? null : Number(v));
    if (norm(oldValue) === norm(newValue)) return null;
    return db.insert('product_price_histories', {
        product_id: product.id, product_name: product.name, field,
        old_value: norm(oldValue), new_value: norm(newValue), source,
        reference_type: reference?.type ?? null, reference_id: reference?.id ?? null, reference_number: reference?.number ?? null,
        ...who(staff),
    });
}
