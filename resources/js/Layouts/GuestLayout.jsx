import ApplicationLogo from '@/Components/ApplicationLogo';
import BrandMark from '@/Components/BrandMark';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-dark pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/" className="flex items-center gap-2.5">
                    <BrandMark className="w-10 h-10" />
                    <span className="text-2xl font-semibold text-text-primary">Lunar Vape</span>
                </Link>
            </div>

            <div className="mt-8 w-full overflow-hidden bg-surface border border-border px-8 py-8 shadow-xl sm:max-w-md sm:rounded-3xl">
                {children}
            </div>
        </div>
    );
}
