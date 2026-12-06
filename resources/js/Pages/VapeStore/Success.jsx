import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import { rupiah } from '@/lib/money';

export default function Success() {
    const [order, setOrder] = useState(null);

    useEffect(() => {
        const lastOrder = localStorage.getItem('vaporix_last_order');
        if (lastOrder) {
            setOrder(JSON.parse(lastOrder));
        } else {
            // If no order data, redirect to shop
            router.visit('/shop');
        }
    }, []);

    if (!order) return null; // Wait for mount & localStorage read

    return (
        <VapeStoreLayout>
            <Head title="Order Confirmed" />

            <section className="pt-4 md:pt-28 pb-24">
                <div className="max-w-2xl mx-auto px-6 text-center">
                    <div className="bg-surface border border-border rounded-2xl p-10 md:p-14">
                        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-8">
                            <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold text-text-primary mb-3">Order Confirmed!</h1>
                        <p className="text-text-secondary mb-10">Thank you for your purchase. Your order is being processed.</p>

                        <div className="text-left bg-dark border border-border rounded-xl p-6 mb-10">
                            <h3 className="text-text-primary font-semibold mb-5">Order Details</h3>
                            <div className="space-y-3 mb-5">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex justify-between text-sm">
                                        <span className="text-text-secondary">{item.name} × {item.quantity}</span>
                                        <span className="text-text-primary">{rupiah((item.price * item.quantity))}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-border pt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Order Total</span>
                                    <span className="text-text-primary font-bold">{rupiah(order.total)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Ship To</span>
                                    <span className="text-text-primary">{order.name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link href="/shop" className="bg-primary text-on-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-hover transition-colors">
                                Continue Shopping
                            </Link>
                            <Link href="/" className="border border-border text-text-secondary font-medium px-8 py-3.5 rounded-xl hover:border-text-secondary hover:text-text-primary transition-colors">
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
