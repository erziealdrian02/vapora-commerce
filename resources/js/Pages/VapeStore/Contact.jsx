import { Head } from '@inertiajs/react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';

export default function Contact() {
    const handleSubmit = (e) => {
        e.preventDefault();
        alert('Message sent successfully!');
        e.target.reset();
    };

    return (
        <VapeStoreLayout>
            <Head title="Contact" />

            <section className="pt-4 md:pt-32 pb-24">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="max-w-2xl mb-14">
                        <p className="text-primary text-sm font-medium uppercase tracking-widest mb-3">Contact</p>
                        <h1 className="text-4xl font-bold text-text-primary mb-4 tracking-tight">Get in Touch</h1>
                        <p className="text-text-secondary text-lg leading-relaxed">Have a question or need help? We're here for you.</p>
                    </div>

                    <div className="grid lg:grid-cols-5 gap-10">
                        {/* Contact Form */}
                        <div className="lg:col-span-3">
                            <div className="bg-surface border border-border rounded-2xl p-8">
                                <h2 className="text-text-primary font-semibold text-lg mb-7">Send us a message</h2>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid sm:grid-cols-2 gap-5">
                                        <div>
                                            <label className="text-text-secondary text-sm mb-2 block">Name</label>
                                            <input 
                                                type="text" 
                                                required 
                                                placeholder="Your name" 
                                                className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors" 
                                            />
                                        </div>
                                        <div>
                                            <label className="text-text-secondary text-sm mb-2 block">Email</label>
                                            <input 
                                                type="email" 
                                                required 
                                                placeholder="you@example.com" 
                                                className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors" 
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm mb-2 block">Subject</label>
                                        <input 
                                            type="text" 
                                            required 
                                            placeholder="How can we help?" 
                                            className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors" 
                                        />
                                    </div>
                                    <div>
                                        <label className="text-text-secondary text-sm mb-2 block">Message</label>
                                        <textarea 
                                            rows="5" 
                                            required 
                                            placeholder="Tell us more..." 
                                            className="w-full bg-dark border border-border rounded-lg px-4 py-3 text-text-primary text-sm placeholder-text-secondary/50 focus:outline-none focus:border-primary transition-colors resize-none"
                                        ></textarea>
                                    </div>
                                    <button type="submit" className="bg-primary text-on-primary font-semibold px-8 py-3.5 rounded-xl hover:bg-primary-hover transition-colors">
                                        Send Message
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="lg:col-span-2 space-y-5">
                            <div className="bg-surface border border-border rounded-2xl p-7">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-text-primary font-semibold mb-1">Email</h3>
                                <p className="text-text-secondary text-sm">hello@vaporix.com</p>
                                <p className="text-text-secondary text-sm">support@vaporix.com</p>
                            </div>
                            <div className="bg-surface border border-border rounded-2xl p-7">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <h3 className="text-text-primary font-semibold mb-1">Phone</h3>
                                <p className="text-text-secondary text-sm">+1 (555) 123-4567</p>
                                <p className="text-text-secondary text-sm">Mon–Fri, 9AM–6PM EST</p>
                            </div>
                            <div className="bg-surface border border-border rounded-2xl p-7">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-text-primary font-semibold mb-1">Address</h3>
                                <p className="text-text-secondary text-sm">Neo Tokyo District, Block 7</p>
                                <p className="text-text-secondary text-sm">Sector 42, Japan</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
