import { Link } from '@inertiajs/react';

export default function CompactProductCard({ product }) {
    return (
        <Link href={`/product/${product.id}`} className="group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-all duration-300 w-48 min-w-[192px] sm:w-56 sm:min-w-[224px]">
            <div className="relative overflow-hidden bg-dark">
                {product.badge && (
                    <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-medium px-2 py-0.5 rounded-md z-10">
                        {product.badge}
                    </span>
                )}
                <img src={product.image} alt={product.name} className="w-full h-40 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-4">
                <span className="text-text-secondary text-[10px] uppercase tracking-widest">{product.category}</span>
                <h3 className="text-text-primary font-semibold text-sm mt-1 mb-2 truncate">{product.name}</h3>
                <div className="flex items-center justify-between">
                    <span className="text-text-primary font-semibold text-sm">${product.price.toFixed(2)}</span>
                    {product.originalPrice && (
                        <span className="text-text-secondary line-through text-xs">${product.originalPrice.toFixed(2)}</span>
                    )}
                </div>
            </div>
        </Link>
    );
}
