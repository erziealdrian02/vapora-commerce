import BrandLogo from '@/Components/BrandLogo';

/** @deprecated Breeze's Laravel logo, replaced by the LUNAR logo. Use <BrandLogo /> directly. */
export default function ApplicationLogo({ className = '', ...props }) {
    return <BrandLogo variant="horizontal" background="light" className={className} {...props} />;
}
