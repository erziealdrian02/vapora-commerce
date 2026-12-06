import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';

/**
 * Phone bottom sheet: slides up over a dark overlay, at most 85% of the screen, body scrolls.
 * Headless UI's Dialog closes it on Esc and on a tap outside, locks page scroll and keeps focus inside.
 * `footer` stays pinned at the bottom (e.g. Reset / Apply). `bodyClassName` replaces the body's scroll/padding (two-panel layouts scroll per column).
 */
export default function BottomSheet({ open, onClose, title, footer, children, bodyClassName = 'overflow-y-auto overscroll-contain px-4 pb-4' }) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-[60]">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-black/60 transition-opacity duration-200 ease-out data-[closed]:opacity-0 motion-reduce:transition-none"
            />
            <div className="fixed inset-x-0 bottom-0 flex justify-center">
                <DialogPanel
                    transition
                    className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-t-2xl border-t border-border bg-surface transition-transform duration-200 ease-out data-[closed]:translate-y-full motion-reduce:transition-none"
                >
                    <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2 shrink-0">
                        <DialogTitle className="text-base font-medium text-text-primary">{title}</DialogTitle>
                        <button type="button" onClick={onClose} aria-label="Tutup" className="w-9 h-9 -mr-2 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-raised">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
                    {/* Pinned footer; the safe-area padding keeps it above the iPhone home indicator */}
                    {footer
                        ? <div className="shrink-0 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>
                        : <div className="shrink-0 pb-[env(safe-area-inset-bottom)]" />}
                </DialogPanel>
            </div>
        </Dialog>
    );
}
