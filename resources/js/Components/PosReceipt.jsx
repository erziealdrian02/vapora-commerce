import { createPortal } from 'react-dom';
import { rupiah as money } from '@/lib/money';
import BrandLogo from '@/Components/BrandLogo';
import { BRAND } from '@/config/brand';

export const PAYMENT_METHODS = {
    cash: 'Tunai',
    card: 'Debit / Kredit',
    ewallet: 'QRIS / E-Wallet',
    transfer: 'Transfer Bank',
};


/** Thermal receipt. Black on white, monospace, sized for 58mm or 80mm paper. */
export default function PosReceipt({ order, paper = 80 }) {
    const date = new Date(order.paid_at ?? order.created_at);
    const row = 'flex justify-between gap-2';
    const customer = order.customer_name ?? order.shipping_name;
    return (
        <div className="pos-receipt bg-white text-black font-mono text-[12px] leading-[1.4]" style={{ width: `${paper}mm`, padding: '4mm 3mm' }}>
            <div className="text-center">
                {/* Fixed height so printReceipt() measures the receipt correctly before the SVG loads */}
                <BrandLogo variant="horizontal" tone="mono" className="mx-auto h-[12mm] w-auto" />
                <div>{BRAND.kana}</div>
            </div>
            <Divider />
            <div className={row}><span>No</span><span>{order.order_number}</span></div>
            <div className={row}><span>Tanggal</span><span>{date.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span></div>
            {order.staff_name && <div className={row}><span>Kasir</span><span className="truncate">{order.staff_name}</span></div>}
            {customer && <div className={row}><span>Pelanggan</span><span className="truncate">{customer}</span></div>}
            <Divider />
            {order.items.map((it) => (
                <div key={it.product_id} className="mb-1">
                    <div>{it.product_name}</div>
                    <div className={row}><span>{it.quantity} x {money(it.price)}</span><span>{money(it.total)}</span></div>
                </div>
            ))}
            <Divider />
            <div className={row}><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
            {order.shipping_cost > 0 && <div className={row}><span>Ongkir</span><span>{money(order.shipping_cost)}</span></div>}
            {order.tax_amount > 0 && <div className={row}><span>PPN 11%</span><span>{money(order.tax_amount)}</span></div>}
            <div className={`${row} text-[14px] font-semibold`}><span>TOTAL</span><span>{money(order.grand_total)}</span></div>
            <Divider />
            <div className={row}><span>Bayar ({PAYMENT_METHODS[order.payment_method]})</span><span>{money(order.paid_amount ?? order.grand_total)}</span></div>
            {order.payment_method === 'cash' && <div className={row}><span>Kembali</span><span>{money(order.change_amount)}</span></div>}
            {order.payment_reference && <div className={row}><span>Ref</span><span className="truncate">{order.payment_reference}</span></div>}
            <Divider />
            <div className="text-center">Terima kasih</div>
            <div className="text-center">Barang yang sudah dibeli tidak dapat dikembalikan</div>
        </div>
    );
}

function Divider() {
    return <div className="border-t border-dashed border-black my-2" />;
}

/** Copy of the receipt mounted on <body>; app.css hides everything else when printing. */
export function PrintArea({ order, paper }) {
    if (!order) return null;
    return createPortal(<div id="print-area" aria-hidden="true"><PosReceipt order={order} paper={paper} /></div>, document.body);
}

/**
 * Print with the paper sized to the receipt itself (e.g. 80mm x 98mm) instead of A4.
 * Chrome takes the page size from @page, so we measure the rendered receipt and write that rule just before printing.
 */
export async function printReceipt() {
    const el = document.querySelector('#print-area .pos-receipt');
    if (!el) return;
    // On the first print of a session the logo SVG may still be loading and would print blank
    const logo = el.querySelector('img');
    if (logo && !logo.complete) await logo.decode().catch(() => {});
    const mm = (px) => (px * 25.4) / 96; // CSS px are 96 per inch
    const width = Math.round(mm(el.offsetWidth)); // 58 or 80
    const height = Math.ceil(mm(el.offsetHeight)) + 2; // +2mm so rounding never spills onto a second page
    let style = document.getElementById('receipt-page-size');
    if (!style) {
        style = document.createElement('style');
        style.id = 'receipt-page-size';
        document.head.appendChild(style);
    }
    style.textContent = `@page { size: ${width}mm ${height}mm; margin: 0; }`;
    window.print();
}
