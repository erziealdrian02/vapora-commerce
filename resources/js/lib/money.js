// All prices are whole rupiah (IDR has no cents in practice).
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const idrShort = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', notation: 'compact', maximumFractionDigits: 1 });

/** 289000 -> "Rp 289.000" */
export const rupiah = (v) => idr.format(Math.round(Number(v) || 0));

/** 48200000 -> "Rp 48,2 jt" (chart axes and labels) */
export const rupiahShort = (v) => idrShort.format(Number(v) || 0);

/** Round any input (string, float) to whole rupiah */
export const toRupiah = (v) => Math.round(Number(v) || 0);
