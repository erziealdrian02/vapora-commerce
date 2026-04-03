import { Link } from '@inertiajs/react';

export default function ProductCard({ product }) {
    return (
        <div className="group bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300">
            <div className="relative overflow-hidden bg-dark">
                {product.badge && (
                    <span className="absolute top-3 left-3 bg-primary text-white text-xs font-medium px-2.5 py-1 rounded-lg z-10">
                        {product.badge}
                    </span>
                )}
                <img src={product.image} alt={product.name} className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-6">
                <span className="text-text-secondary text-xs uppercase tracking-widest">{product.category}</span>
                <h3 className="text-text-primary font-bold text-base mt-1.5 mb-3">{product.name}</h3>
                <div className="flex items-center gap-1 mb-4">
                    <Stars rating={product.rating} />
                    <span className="text-text-secondary text-xs ml-1.5">({product.reviews})</span>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <span className="text-text-primary font-semibold text-lg">${product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                            <span className="text-text-secondary line-through text-sm ml-2">${product.originalPrice.toFixed(2)}</span>
                        )}
                    </div>
                    <Link href={`/product/${product.id}`} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors duration-200">
                        View
                    </Link>
                </div>
            </div>
        </div>
    );
}

function Stars({ rating }) {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars.push(<svg key={i} className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>);
        } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
            stars.push(<svg key={i} className="w-3.5 h-3.5 text-amber-400 fill-current opacity-50" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>);
        } else {
            stars.push(<svg key={i} className="w-3.5 h-3.5 text-border fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>);
        }
    }
    return <>{stars}</>;
}
