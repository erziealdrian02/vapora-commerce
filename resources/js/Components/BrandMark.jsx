import { useState } from 'react';

// Lunar Vape mark: the real logo file if present, otherwise a flat crescent from it.
export default function BrandMark({ className = 'w-9 h-9' }) {
    const [missing, setMissing] = useState(false);

    if (!missing) {
        return <img src="/img/logo.png" alt="" onError={() => setMissing(true)} className={`${className} rounded-full object-cover shrink-0`} />;
    }

    return (
        <span className={`${className} rounded-full bg-deep border border-border flex items-center justify-center shrink-0`} aria-hidden="true">
            <svg className="w-1/2 h-1/2 text-accent" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
            </svg>
        </span>
    );
}
