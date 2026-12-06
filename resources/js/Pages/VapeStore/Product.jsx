import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import ProductCard from '@/Components/ProductCard';
import { useCart } from '@/Contexts/CartContext';
import { useAlert } from '@/Contexts/AlertContext';
import { useStoreProducts } from '@/mock/db';
import { rupiah } from '@/lib/money';

export default function Product({ productId }) {
    const { addToCart } = useCart();
    const { showAlert } = useAlert();
    const products = useStoreProducts();
    const product = products.find(p => p.id === parseInt(productId));
    const relatedProducts = products.filter(p => p.id !== product?.id).slice(0, 4);
    
    const [quantity, setQuantity] = useState(1);
    const [activeImageHue, setActiveImageHue] = useState(0);

    const changeQuantity = (delta) => {
        setQuantity(prev => Math.max(1, prev + delta));
    };

    // Deleted or drafted in admin (mock DB)
    if (!product) {
        return (
            <VapeStoreLayout>
                <Head title="Product not found" />
                <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 md:pt-32 pb-24">
                    <h1 className="text-2xl font-medium text-text-primary">Product not found</h1>
                    <p className="mt-2 text-text-secondary text-sm">It may have been removed or is no longer available</p>
                    <Link href="/shop" className="inline-flex items-center h-10 px-4 mt-6 rounded-lg bg-raised border border-border text-text-primary text-sm font-medium hover:bg-border transition-colors">Back to shop</Link>
                </div>
            </VapeStoreLayout>
        );
    }

    const handleAddToCart = () => {
        addToCart(product, quantity);
        showAlert(`${quantity}x ${product.name} berhasil ditambahkan!`, 'success');
    };

    const handleBuyNow = () => {
        addToCart(product, quantity);
        router.visit('/cart');
    };

    return (
        <VapeStoreLayout>
            <Head title={`${product.name}`} />

            {/* Product Detail */}
            <section className="pt-4 md:pt-28 pb-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center gap-2 text-sm text-text-secondary mb-10">
                        <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
                        <span className="text-border">/</span>
                        <Link href="/shop" className="hover:text-text-primary transition-colors">Shop</Link>
                        <span className="text-border">/</span>
                        <span className="text-text-primary">{product.name}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
                        {/* Images */}
                        <div className="space-y-4">
                            <div className="bg-surface border border-border rounded-2xl overflow-hidden relative">
                                {product.badge && (
                                    <span className="absolute top-4 left-4 bg-primary text-on-primary text-xs font-medium px-3 py-1 rounded-lg z-10">
                                        {product.badge}
                                    </span>
                                )}
                                <img 
                                    src={product.image} 
                                    alt={product.name} 
                                    style={{ filter: `hue-rotate(${activeImageHue}deg)` }}
                                    className="w-full h-80 lg:h-[480px] object-cover transition-all duration-300"
                                />
                            </div>
                            <div className="grid grid-cols-4 gap-3">
                                {[0, 1, 2, 3].map(i => {
                                    const hue = i * 40;
                                    const isActive = activeImageHue === hue;
                                    return (
                                        <button 
                                            key={i}
                                            onClick={() => setActiveImageHue(hue)}
                                            className={`bg-surface border ${isActive ? 'border-primary' : 'border-border'} rounded-xl overflow-hidden hover:border-primary/50 transition-colors cursor-pointer`}
                                        >
                                            <img 
                                                src={product.image} 
                                                alt={`View ${i + 1}`} 
                                                style={{ filter: `hue-rotate(${hue}deg)` }}
                                                className="w-full h-20 object-cover"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Details */}
                        <div className="lg:py-2">
                            <span className="text-text-secondary text-xs uppercase tracking-widest">{product.category}</span>
                            <h1 className="text-3xl lg:text-4xl font-bold text-text-primary mt-2 mb-5 tracking-tight">{product.name}</h1>
                            
                            <div className="flex items-center gap-2 mb-6">
                                <Stars rating={product.rating} />
                                <span className="text-text-secondary text-sm ml-1">{product.rating} · {product.reviews} reviews</span>
                            </div>

                            <div className="mb-8 block">
                                <span className="text-3xl font-bold text-text-primary">
                                    {rupiah(product.price)}
                                </span>
                                {product.originalPrice && (
                                    <>
                                        <span className="text-text-secondary line-through text-base ml-3">
                                            {rupiah(product.originalPrice)}
                                        </span>
                                        <span className="bg-primary/15 text-primary text-xs font-medium px-2 py-1 rounded-lg ml-3">
                                            -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                                        </span>
                                    </>
                                )}
                            </div>

                            <p className="text-text-secondary leading-relaxed mb-8">{product.description}</p>
                            
                            <div className="bg-surface border border-border rounded-xl p-6 mb-8">
                                <h3 className="text-text-primary font-semibold text-sm mb-4">Specifications</h3>
                                <ul className="space-y-1">
                                    {product.specs.map((spec, i) => (
                                        <li key={i} className="flex items-center gap-3 text-text-secondary text-sm py-1">
                                            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                            </svg>
                                            {spec}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="flex items-center gap-5 mb-8">
                                <span className="text-text-primary text-sm font-medium">Quantity</span>
                                <div className="flex items-center border border-border rounded-lg overflow-hidden">
                                    <button onClick={() => changeQuantity(-1)} className="px-4 py-2.5 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors text-sm">−</button>
                                    <span className="px-5 py-2.5 text-text-primary font-semibold bg-surface border-x border-border min-w-[48px] text-center text-sm">{quantity}</span>
                                    <button onClick={() => changeQuantity(1)} className="px-4 py-2.5 text-text-secondary hover:text-text-primary hover:bg-surface transition-colors text-sm">+</button>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button onClick={handleAddToCart} className="flex-1 bg-primary text-on-primary font-semibold py-3.5 rounded-xl hover:bg-primary-hover transition-colors duration-200 flex items-center justify-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                                    </svg>
                                    Add to Cart
                                </button>
                                <button onClick={handleBuyNow} className="flex-1 border border-border text-text-secondary font-semibold py-3.5 rounded-xl hover:border-text-secondary hover:text-text-primary transition-colors duration-200 text-center">
                                    Buy Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Products */}
            <section className="pb-24 border-t border-border pt-20">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <h2 className="text-2xl font-bold text-text-primary mb-10">You Might Also Like</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
                        {relatedProducts.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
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
