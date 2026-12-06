import { Link } from '@inertiajs/react';
import { rupiah } from '@/lib/money';

// Phones: shop-app card (2-line name, rating, no specs). sm: and up: unchanged.
export default function CompactProductCard({ product, className = '' }) {
    return (
        <Link href={`/product/${product.id}`} className={`group block ${className} bg-surface border border-border rounded-xl overflow-hidden hover:border-text-muted/40 hover:bg-raised transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary`}>
            <div className="relative aspect-square overflow-hidden bg-deep">
                {product.badge && (
                    <span className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 bg-dark/85 border border-border text-text-primary text-[10px] leading-4 sm:leading-normal sm:text-xs px-1.5 sm:px-2 sm:py-1 rounded sm:rounded-md z-10">
                        {product.badge}
                    </span>
                )}
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-2 sm:p-4">
                <p className="text-text-muted text-[11px] sm:text-xs truncate">{product.category}</p>
                <h3 className="text-text-primary font-medium text-sm leading-5 mt-0.5 sm:mt-1 line-clamp-2 min-h-[2.5rem] sm:line-clamp-1 sm:min-h-0">{product.name}</h3>
                <p className="hidden sm:block font-mono text-xs text-text-secondary mt-2 truncate">{product.specs.slice(0, 2).join(' · ')}</p>
                <div className="flex flex-wrap items-baseline gap-x-2 mt-1.5 sm:mt-3 tabular-nums">
                    <span className={`text-sm font-semibold sm:font-medium ${product.originalPrice ? 'text-accent' : 'text-text-primary'}`}>{rupiah(product.price)}</span>
                    {product.originalPrice && (
                        <span className="hidden sm:inline text-text-muted line-through text-xs">{rupiah(product.originalPrice)}</span>
                    )}
                </div>
                {/* Phones: old price and rating share one small line. Always rendered, even empty, so cards in a row line up. */}
                <p className="sm:hidden mt-1 h-4 leading-4 text-[11px] text-text-muted tabular-nums truncate">
                    {product.originalPrice && <span className="line-through">{rupiah(product.originalPrice)}</span>}
                    {product.originalPrice && product.rating > 0 && ' · '}
                    {product.rating > 0 && (
                        <>
                            <span className="text-text-secondary" aria-hidden="true">★</span> {product.rating}
                            <span className="sr-only"> out of 5,</span> · {product.reviews}<span className="sr-only"> reviews</span>
                        </>
                    )}
                </p>
            </div>
        </Link>
    );
}
