import { Link } from '@inertiajs/react';
import { rupiah } from '@/lib/money';

export default function CompactProductCard({ product }) {
    return (
        <Link href={`/product/${product.id}`} className="group block bg-surface border border-border rounded-xl overflow-hidden hover:border-text-muted/40 hover:bg-raised transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            <div className="relative aspect-square overflow-hidden bg-deep">
                {product.badge && (
                    <span className="absolute top-3 left-3 bg-dark/85 border border-border text-text-primary text-xs px-2 py-1 rounded-md z-10">
                        {product.badge}
                    </span>
                )}
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
                <p className="text-text-muted text-xs">{product.category}</p>
                <h3 className="text-text-primary font-medium text-sm mt-1 truncate">{product.name}</h3>
                <p className="font-mono text-xs text-text-secondary mt-2 truncate">{product.specs.slice(0, 2).join(' · ')}</p>
                <div className="flex items-baseline gap-2 mt-3 tabular-nums">
                    <span className={`text-sm font-medium ${product.originalPrice ? 'text-accent' : 'text-text-primary'}`}>{rupiah(product.price)}</span>
                    {product.originalPrice && (
                        <span className="text-text-muted line-through text-xs">{rupiah(product.originalPrice)}</span>
                    )}
                </div>
            </div>
        </Link>
    );
}
