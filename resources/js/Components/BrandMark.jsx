import BrandLogo from '@/Components/BrandLogo';

/** @deprecated Use <BrandLogo variant="icon" />. Kept so older imports still show the LUNAR icon. */
export default function BrandMark({ className = 'w-9 h-9', ...props }) {
    return <BrandLogo variant="icon" alt="" className={className} {...props} />;
}
