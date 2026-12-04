// Date and number formatting for admin pages (Indonesian locale).

/** Local calendar date YYYY-MM-DD (not UTC), so "today" matches the shop's clock */
export const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** "2026-12-04" -> "Jumat, 4 Desember 2026" */
export const fmtDay = (ymd) => new Date(`${ymd}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** ISO timestamp -> "14.40" */
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

/** 1200 -> "1.200" */
export const num = (n) => Number(n).toLocaleString('id-ID');
