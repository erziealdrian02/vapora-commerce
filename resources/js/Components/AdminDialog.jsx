import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

export const inputClass = 'w-full bg-dark border border-border rounded-lg px-3 h-10 text-sm text-text-primary focus:border-primary focus:ring-1 focus:ring-primary transition-colors';
export const labelClass = 'block text-sm font-medium text-text-secondary mb-1.5';
const btn = 'h-10 px-4 rounded-lg text-sm font-medium transition-colors';

// wide: false = small form, true = max-w-2xl, 'xl' = max-w-3xl (three-column forms)
export default function AdminDialog({ show, onClose, title, children, wide = false }) {
    return (
        <Dialog open={show} onClose={onClose} className="relative z-50">
            <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
            <div className="fixed inset-0 overflow-y-auto p-4 flex items-start sm:items-center justify-center">
                <DialogPanel className={`w-full ${wide === 'xl' ? 'max-w-3xl' : wide ? 'max-w-2xl' : 'max-w-md'} bg-surface border border-border rounded-2xl p-6`}>
                    <DialogTitle className="text-lg font-semibold text-text-primary mb-5">{title}</DialogTitle>
                    {children}
                </DialogPanel>
            </div>
        </Dialog>
    );
}

export function DialogActions({ onCancel, submitLabel = 'Simpan', danger = false, onSubmit, className = 'mt-6' }) {
    return (
        <div className={`flex justify-end gap-3 ${className}`}>
            <button type="button" onClick={onCancel} className={`${btn} bg-raised border border-border text-text-primary hover:bg-border`}>Batal</button>
            <button
                type={onSubmit ? 'button' : 'submit'}
                onClick={onSubmit}
                className={`${btn} ${danger ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-primary text-on-primary hover:bg-primary-hover'}`}
            >
                {submitLabel}
            </button>
        </div>
    );
}

/** Delete confirmation; `item` is the row being deleted or null when closed. */
export function ConfirmDelete({ item, label, note, onConfirm, onClose }) {
    return (
        <AdminDialog show={!!item} onClose={onClose} title={`Hapus ${label}?`}>
            <p className="text-sm text-text-secondary">
                <span className="text-text-primary font-medium">{item?.name}</span> akan dihapus dari data mock.{note ? ` ${note}` : ''}
            </p>
            <DialogActions onCancel={onClose} submitLabel="Hapus" danger onSubmit={() => { onConfirm(item); onClose(); }} />
        </AdminDialog>
    );
}

export function RowActions({ onEdit, onDelete }) {
    return (
        <div className="flex items-center justify-end gap-1">
            <button onClick={onEdit} className="text-text-secondary hover:text-primary hover:bg-dark transition-colors p-2 rounded-lg" title="Edit" aria-label="Edit">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            </button>
            <button onClick={onDelete} className="text-text-secondary hover:text-red-400 hover:bg-dark transition-colors p-2 rounded-lg" title="Hapus" aria-label="Hapus">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
        </div>
    );
}

export const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
