import { Link } from '@inertiajs/react';
import { rupiah } from '@/lib/money';

export default function ProductCard({ product, className = '' }) {
    return (
        <div className={`group ${className} bg-surface border border-border rounded-2xl overflow-hidden hover:border-text-muted/40 transition-colors`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-deep">
                {product.badge && (
                    <span className="absolute top-3 left-3 bg-dark/85 border border-border text-text-primary text-xs px-2 py-1 rounded-md z-10">
                        {product.badge}
                    </span>
                )}
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-5">
                <p className="text-text-muted text-xs">{product.category}</p>
                <h3 className="text-text-primary font-medium text-base mt-1">{product.name}</h3>
                <p className="font-mono text-xs text-text-secondary mt-2 truncate">{product.specs.slice(0, 3).join(' · ')}</p>
                <div className="flex items-center gap-1 mt-3">
                    <Stars rating={product.rating} />
                    <span className="text-text-muted text-xs ml-1.5 tabular-nums">{product.rating} ({product.reviews})</span>
                </div>
                <div className="flex items-end justify-between gap-3 mt-4">
                    {/* Stacked: rupiah amounts are too long to sit side by side with the button */}
                    <div className="flex flex-col min-w-0 tabular-nums">
                        {product.originalPrice && (
                            <span className="text-text-muted line-through text-xs">{rupiah(product.originalPrice)}</span>
                        )}
                        <span className={`font-medium text-lg ${product.originalPrice ? 'text-accent' : 'text-text-primary'}`}>{rupiah(product.price)}</span>
                    </div>
                    <Link href={`/product/${product.id}`} className="shrink-0 bg-raised border border-border text-text-primary px-4 h-9 inline-flex items-center rounded-lg text-sm font-medium hover:bg-border transition-colors">
                        View
                    </Link>
                </div>
            </div>
        </div>
    );
}

function Stars({ rating }) {
    return (
        <>
            {[1, 2, 3, 4, 5].map((i) => {
                const filled = i <= Math.floor(rating);
                const half = !filled && i === Math.ceil(rating) && rating % 1 !== 0;
                return (
                    <svg key={i} className={`w-3.5 h-3.5 fill-current ${filled || half ? 'text-text-primary' : 'text-border'} ${half ? 'opacity-50' : ''}`} viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                );
            })}
        </>
    );
}
