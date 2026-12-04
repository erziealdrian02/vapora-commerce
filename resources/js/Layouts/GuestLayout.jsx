import BrandLogo from '@/Components/BrandLogo';
import { BRAND } from '@/config/brand';
import { Link } from '@inertiajs/react';

// logo: 'stacked' (login, register) or 'horizontal' (password and email screens)
export default function GuestLayout({ children, logo = 'stacked' }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-dark pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/" aria-label={`${BRAND.name}, home`} className="block">
                    <BrandLogo variant={logo} size={logo === 'stacked' ? 'md' : 'lg'} alt="" className="sm:hidden" />
                    <BrandLogo variant={logo} size="lg" alt="" className="hidden sm:block" />
                </Link>
            </div>

            <div className="mt-8 w-full overflow-hidden bg-surface border border-border px-8 py-8 shadow-xl sm:max-w-md sm:rounded-3xl">
                {children}
            </div>
        </div>
    );
}
