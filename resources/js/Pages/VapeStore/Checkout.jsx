import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { useCart } from '@/Contexts/CartContext';
import { rupiah } from '@/lib/money';

export default function Checkout() {
    const { cart, getCartTotal, clearCart } = useCart();
    
    const [formData, setFormData] = useState({
        fullname: '',
        address: '',
        phone: '',
        payment: 'transfer'
    });

    // In a real app we might redirect earlier, but for now we follow the HTML logic
    useEffect(() => {
        if (cart.length === 0) {
            router.visit('/cart');
        }
    }, [cart]);

    const subtotal = getCartTotal();
    const shipping = subtotal >= 500000 || subtotal === 0 ? 0 : 15000;
    const grandTotal = subtotal + shipping;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const placeOrder = (e) => {
        e.preventDefault();
        if (!formData.fullname || !formData.address || !formData.phone) {
            alert('Please fill in all shipping fields.');
            return;
        }

        // Save order logic from template
        localStorage.setItem('vaporix_last_order', JSON.stringify({
            items: cart,
            total: grandTotal,
            name: formData.fullname,
            address: formData.address,
            phone: formData.phone
        }));
        
        clearCart();
        router.visit('/success');
    };

    if (cart.length === 0) {
        return null; // Don't render if redirecting
    }

    return (
        <VapeStoreLayout>
            <Head title="Checkout" />

            <section className="pt-4 md:pt-28 pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center gap-2 text-sm text-text-secondary mb-6">
                        <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
                        <span className="text-border">/</span>
                        <Link href="/cart" className="hover:text-text-primary transition-colors">Cart</Link>
                        <span className="text-border">/</span>
                        <span className="text-text-primary">Checkout</span>
                    </div>
                    
                    <h1 className="text-3xl font-bold text-text-primary mb-12">Checkout</h1>

                    <form onSubmit={placeOrder} className="flex flex-col lg:flex-row gap-10">
                        {/* Form Details */}
                        <div className="flex-1 space-y-8">
                            {/* Shipping Info */}
                            <div className="bg-surface border border-border rounded-xl p-7">
                                <h2 className="text-text-primary font-semibold text-lg mb-6">Shipping Information</h2>
                                <div className="space-y-5">
                                    <div>
                                        <label className="text-text-secondary text-sm mb-2 block">Full Name</label>
                                        <input 
                                            type="text" 
                                            name="fullname"
                                            value={formData.fullname}
                                            onChange={handleChange}
                                            placeholder="John Doe" 
                                            className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors" 
                                        />
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm mb-2 block">Address</label>
                                        <textarea 
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            rows="3" 
                                            placeholder="Enter your full address" 
                                            className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors resize-none"
                                        ></textarea>
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm mb-2 block">Phone Number</label>
                                        <input 
                                            type="tel" 
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+1 (555) 000-0000" 
                                            className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors" 
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="bg-surface border border-border rounded-xl p-7">
                                <h2 className="text-text-primary font-semibold text-lg mb-6">Payment Method</h2>
                                <div className="space-y-3">
                                    <label className={`flex items-center gap-4 border rounded-lg p-4 cursor-pointer transition-colors ${formData.payment === 'transfer' ? 'bg-primary/5 border-primary' : 'bg-dark border-border hover:border-primary/30'}`}>
                                        <input 
                                            type="radio" 
                                            name="payment" 
                                            value="transfer" 
                                            checked={formData.payment === 'transfer'}
                                            onChange={handleChange}
                                            className="w-4 h-4 accent-primary" 
                                        />
                                        <div>
                                            <span className="text-text-primary text-sm font-medium">Bank Transfer</span>
                                            <p className="text-text-secondary text-xs mt-0.5">Transfer to our bank account</p>
                                        </div>
                                    </label>
                                    <label className={`flex items-center gap-4 border rounded-lg p-4 cursor-pointer transition-colors ${formData.payment === 'ewallet' ? 'bg-primary/5 border-primary' : 'bg-dark border-border hover:border-primary/30'}`}>
                                        <input 
                                            type="radio" 
                                            name="payment" 
                                            value="ewallet" 
                                            checked={formData.payment === 'ewallet'}
                                            onChange={handleChange}
                                            className="w-4 h-4 accent-primary" 
                                        />
                                        <div>
                                            <span className="text-text-primary text-sm font-medium">E-Wallet</span>
                                            <p className="text-text-secondary text-xs mt-0.5">GoPay, OVO, DANA, ShopeePay</p>
                                        </div>
                                    </label>
                                    <label className={`flex items-center gap-4 border rounded-lg p-4 cursor-pointer transition-colors ${formData.payment === 'cod' ? 'bg-primary/5 border-primary' : 'bg-dark border-border hover:border-primary/30'}`}>
                                        <input 
                                            type="radio" 
                                            name="payment" 
                                            value="cod" 
                                            checked={formData.payment === 'cod'}
                                            onChange={handleChange}
                                            className="w-4 h-4 accent-primary" 
                                        />
                                        <div>
                                            <span className="text-text-primary text-sm font-medium">Cash on Delivery</span>
                                            <p className="text-text-secondary text-xs mt-0.5">Pay when you receive your order</p>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:w-96 shrink-0">
                            <div className="bg-surface border border-border rounded-xl p-7 sticky top-24">
                                <h3 className="text-text-primary font-semibold text-lg mb-7">Order Summary</h3>
                                
                                <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 scroll-slider">
                                    {cart.map(item => (
                                        <div key={item.id} className="flex items-center gap-4">
                                            <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-text-primary text-sm font-medium truncate">{item.name}</p>
                                                <p className="text-text-secondary text-xs">Qty: {item.quantity}</p>
                                            </div>
                                            <span className="text-text-primary text-sm font-medium">
                                                {rupiah((item.price * item.quantity))}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-border pt-5 space-y-3 mb-7">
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
                                    <div className="border-t border-border pt-3 flex justify-between">
                                        <span className="text-text-primary font-medium">Total</span>
                                        <span className="text-text-primary font-bold text-xl">{rupiah(grandTotal)}</span>
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-primary text-on-primary font-semibold py-3.5 rounded-xl hover:bg-primary-hover transition-colors">
                                    Place Order
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
