import { Head, Link, router } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { useCart } from '@/Contexts/CartContext';
import { useAlert } from '@/Contexts/AlertContext';
import { rupiah } from '@/lib/money';

export default function Cart() {
    const { cart, updateQuantity, removeFromCart, getCartTotal } = useCart();
    const { showAlert } = useAlert();
    const subtotal = getCartTotal();
    const shipping = subtotal >= 500000 || subtotal === 0 ? 0 : 15000;
    const grandTotal = subtotal + shipping;

    const handleUpdateQuantity = (id, delta, currentQty) => {
        const newQty = Math.max(1, currentQty + delta);
        updateQuantity(id, newQty);
    };

    return (
        <VapeStoreLayout>
            <Head title="Cart" />

            <section className="pt-4 md:pt-28 pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center gap-2 text-sm text-text-secondary mb-6">
                        <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
                        <span className="text-border">/</span>
                        <span className="text-text-primary">Cart</span>
                    </div>

                    <h1 className="text-3xl font-bold text-text-primary mb-12">Shopping Cart</h1>

                    {cart.length === 0 ? (
                        <div className="text-center py-24">
                            <svg className="w-16 h-16 text-border mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                            </svg>
                            <h2 className="text-text-primary text-xl font-semibold mb-2">Your cart is empty</h2>
                            <p className="text-text-secondary mb-8">Looks like you haven't added anything yet.</p>
                            <Link href="/shop" className="bg-primary text-on-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-hover transition-colors inline-block">
                                Browse Products
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col lg:flex-row gap-10">
                            <div className="flex-1 space-y-4">
                                {cart.map(item => (
                                    <div key={item.id} className="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-primary/20 transition-colors">
                                        <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
                                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                                            <h3 className="text-text-primary font-semibold truncate">{item.name}</h3>
                                            <p className="text-text-secondary text-sm mt-0.5">{rupiah(item.price)} each</p>
                                        </div>
                                        <div className="flex items-center gap-5 w-full sm:w-auto justify-between sm:justify-end mt-4 sm:mt-0">
                                            <div className="flex items-center border border-border rounded-lg overflow-hidden shrink-0">
                                                <button onClick={() => handleUpdateQuantity(item.id, -1, item.quantity)} className="px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-dark transition-colors text-sm">−</button>
                                                <span className="px-4 py-2 text-text-primary font-medium bg-dark border-x border-border text-sm min-w-[40px] text-center">{item.quantity}</span>
                                                <button onClick={() => handleUpdateQuantity(item.id, 1, item.quantity)} className="px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-dark transition-colors text-sm">+</button>
                                            </div>
                                            <span className="text-text-primary font-semibold min-w-[70px] text-right shrink-0">
                                                {rupiah((item.price * item.quantity))}
                                            </span>
                                            <button 
                                                onClick={() => {
                                                    removeFromCart(item.id);
                                                    showAlert('Produk dihapus dari keranjang', 'success');
                                                }}
                                                className="text-text-secondary hover:text-red-400 transition-colors p-1 shrink-0"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="lg:w-96">
                                <div className="bg-surface border border-border rounded-xl p-7 sticky top-24">
                                    <h3 className="text-text-primary font-semibold text-lg mb-7">Order Summary</h3>
                                    <div className="space-y-4 mb-7">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Subtotal</span>
                                            <span className="text-text-primary">{rupiah(subtotal)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-text-secondary">Shipping</span>
                                            <span className="text-text-primary">
                                                {shipping === 0 ? <span className="text-emerald-400">FREE</span> : rupiah(shipping)}
                                            </span>
                                        </div>
                                        {shipping > 0 && (
                                            <p className="text-xs text-text-secondary">Free shipping on orders over Rp 500.000</p>
                                        )}
                                        <div className="border-t border-border pt-4 flex justify-between mt-4">
                                            <span className="text-text-primary font-medium">Total</span>
                                            <span className="text-text-primary font-bold text-xl">{rupiah(grandTotal)}</span>
                                        </div>
                                    </div>
                                    
                                    <Link href="/checkout" className="w-full bg-primary text-on-primary font-semibold flex items-center justify-center py-3.5 rounded-xl hover:bg-primary-hover transition-colors text-center">
                                        Proceed to Checkout
                                    </Link>
                                    <Link href="/shop" className="w-full border border-border text-text-secondary text-sm flex items-center justify-center py-3 rounded-xl mt-3 hover:border-text-secondary hover:text-text-primary transition-colors text-center">
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </VapeStoreLayout>
    );
}
