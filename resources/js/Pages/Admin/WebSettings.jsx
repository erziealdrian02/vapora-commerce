import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function WebSettings() {
    const [activeTab, setActiveTab] = useState('identitas');

    // State yang dapat ditambah/dikurang (Arrays)
    const [settings, setSettings] = useState({
        webName: 'Lunar Vape',
        mapsEmbed: '<iframe src="https://www.google.com/maps/embed?pb=..."></iframe>',
        sliders: [
            { id: 1, title1: 'Elevate Your', title2: 'Vaping Experience', subtitle: 'Cutting-edge vape technology crafted for performance enthusiasts.' }
        ],
        promos: [
            { id: 1, title: '30% OFF Box Mods', code: 'CYBER30' }
        ],
        featuredCategories: [
            { id: 1, title: 'Our Collection', subtitle: 'Featured Products', categorySlug: 'all', limit: 6 }
        ],
        aboutSections: [
            { id: 1, title: 'Sejarah Perusahaan', subtitle: 'Bagaimana Kami Dibangun', content: 'Lunar Vape was founded in 2026 with a singular vision: to provide vapers with the highest quality devices and e-liquids on the market.' }
        ],
        contacts: [
            { id: 1, type: 'email', value: 'support@vaporix.com' },
            { id: 2, type: 'phone', value: '+62 812-3456-7890' }
        ]
    });

    const handleChange = (e) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    // Generic Array Handlers
    const handleArrayChange = (category, index, field, value) => {
        const newArray = [...settings[category]];
        newArray[index] = { ...newArray[index], [field]: value };
        setSettings({ ...settings, [category]: newArray });
    };

    const addArrayItem = (category, defaultItem) => {
        setSettings({ ...settings, [category]: [...settings[category], { id: Date.now(), ...defaultItem }] });
    };

    const removeArrayItem = (category, id) => {
        setSettings({ ...settings, [category]: settings[category].filter(item => item.id !== id) });
    };

    const tabs = [
        { id: 'identitas', label: 'Identitas & Nav', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
        { id: 'beranda', label: 'Home & Promo', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
        { id: 'about', label: 'Tentang Kami', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
        { id: 'kontak', label: 'Kontak & Maps', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' }
    ];

    const getContactIconInfo = (type) => {
        switch(type) {
            case 'email': return { label: 'Email Address', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' };
            case 'phone': return { label: 'Phone / WA', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' };
            case 'instagram': return { label: 'Instagram URL', icon: 'M4 4h16v16H4V4z M12 8a4 4 0 100 8 4 4 0 000-8z M16.5 7.5v.01' }; // Simplified SVG
            case 'facebook': return { label: 'Facebook URL', icon: 'M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z' };
            default: return { label: 'Link Lainnya', icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' };
        }
    };

    return (
        <AdminLayout header="Pengaturan Tampilan UI">
            <Head title="Admin - Web Settings" />

            {/* Tab Navigation */}
            <div className="bg-surface border border-border p-2 rounded-2xl flex flex-wrap gap-2 mb-8">
                {tabs.map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                            activeTab === tab.id 
                            ? 'bg-primary text-on-primary shadow-lg' 
                            : 'text-text-secondary hover:text-text-primary hover:bg-dark'
                        }`}
                    >
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} />
                            {tab.id === 'kontak' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />}
                        </svg>
                        <span className="whitespace-nowrap">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Tab Content Area */}
            <div className="bg-surface border border-border rounded-3xl p-6 lg:p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

                {activeTab === 'identitas' && (
                    <div className="space-y-8 relative z-10 animate-fade-in">
                        <div>
                            <h3 className="text-lg md:text-xl font-bold text-text-primary mb-2">Identitas Dasar</h3>
                            <p className="text-text-secondary text-xs md:text-sm mb-6">Informasi utama penamaan dan logo yang muncul di Header pelangan.</p>
                            
                            <div className="grid md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-2">Nama Toko (Title)</label>
                                    <input type="text" name="webName" value={settings.webName} onChange={handleChange} className="w-full bg-dark border border-border rounded-xl px-4 py-3 text-text-primary focus:border-primary focus:ring-1 focus:ring-primary text-sm shadow-inner" />
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-text-secondary mb-2">Logo SVG / Gambar</label>
                                        <input type="file" className="w-full bg-dark border border-border rounded-xl px-4 py-2.5 text-text-secondary text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary file:text-on-primary hover:file:bg-primary-hover" />
                                    </div>
                                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center shrink-0 mt-7 border border-primary/30">
                                        <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-border pt-8">
                            <h3 className="text-lg md:text-xl font-bold text-text-primary mb-2">Icon Navigasi Navbar</h3>
                            <p className="text-text-secondary text-xs md:text-sm mb-6">Aktifkan modul icon yang terlihat oleh pengunjung di pojok kanan atas layar navigasi.</p>
                            
                            <div className="grid sm:grid-cols-3 gap-4">
                                {['Icon Pencarian (Search)', 'Icon Keranjang (Cart)', 'Icon Profil (User Log)'].map((iconName, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-dark border border-border rounded-xl hover:border-primary/50 transition-colors">
                                        <span className="text-sm text-text-primary font-medium">{iconName}</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'beranda' && (
                    <div className="space-y-12 relative z-10 animate-fade-in">
                        {/* Section: Slider Hero */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg md:text-xl font-bold text-text-primary">Daftar Hero Slider</h3>
                                <button onClick={() => addArrayItem('sliders', { title1: 'New Banner', title2: 'Highlight', subtitle: 'Deskripsi singkat' })} className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Tambah Slider
                                </button>
                            </div>
                            <p className="text-text-secondary text-xs mb-6">Slider akan bergeser otomatis di halaman depan. Tambahkan sebanyak yang kau mau.</p>
                            
                            <div className="space-y-4">
                                {settings.sliders.map((slider, index) => (
                                    <div key={slider.id} className="bg-dark/50 p-5 rounded-2xl border border-border/50 relative group">
                                        {/* Delete Button */}
                                        <button onClick={() => removeArrayItem('sliders', slider.id)} className="absolute top-4 right-4 text-text-secondary opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-all bg-dark rounded-md border border-border" title="Hapus Slider">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                        
                                        <h4 className="text-sm font-bold text-primary mb-4 pr-10">Slider #{index + 1}</h4>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Baris Judul Pertama (Putih)</label>
                                                <input type="text" value={slider.title1} onChange={e => handleArrayChange('sliders', index, 'title1', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary focus:border-primary text-sm shadow-inner" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Baris Judul Kedua (Aksen Menu)</label>
                                                <input type="text" value={slider.title2} onChange={e => handleArrayChange('sliders', index, 'title2', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary focus:border-primary text-sm shadow-inner" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Teks Subtitle / Deskripsi Bawah</label>
                                                <textarea value={slider.subtitle} onChange={e => handleArrayChange('sliders', index, 'subtitle', e.target.value)} rows="2" className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary focus:border-primary text-sm shadow-inner resize-none"></textarea>
                                            </div>
                                            <div className="md:col-span-2 mt-2">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5 flex items-center gap-2">
                                                    Gambar (Opsional) 
                                                    <span className="text-[0.625rem] bg-surface px-2 py-0.5 rounded border border-border">PNG Transparan disarankan</span>
                                                </label>
                                                <input type="file" className="text-xs text-text-secondary file:py-1 file:px-3 file:rounded-md file:bg-primary file:text-on-primary file:font-semibold file:border-0 hover:file:bg-primary-hover w-full" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {settings.sliders.length === 0 && (
                                    <div className="text-center py-6 border-2 border-dashed border-border rounded-2xl text-text-secondary text-sm">Tidak ada slider. (Beranda akan kosong)</div>
                                )}
                            </div>
                        </div>

                        {/* Section: Showcase Categories */}
                        <div className="border-t border-border pt-8">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg md:text-xl font-bold text-text-primary">Etalase Katalog (Kategori Pilihan)</h3>
                                <button onClick={() => addArrayItem('featuredCategories', { title: 'Daftar Baru', subtitle: 'Label', categorySlug: 'all', limit: 6 })} className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 hover:bg-emerald-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Tambah Baris Etalase
                                </button>
                            </div>
                            <p className="text-text-secondary text-xs mb-6">Tambahkan barisan produk yang dikelompokkan berdasarkan kategori pada halaman beranda utama.</p>
                            
                            <div className="space-y-4">
                                {settings.featuredCategories.map((showcase, index) => (
                                    <div key={showcase.id} className="bg-dark/50 p-5 rounded-2xl border border-border/50 relative group">
                                        <button onClick={() => removeArrayItem('featuredCategories', showcase.id)} className="absolute top-4 right-4 text-text-secondary opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-all bg-dark rounded-md border border-border" title="Hapus Showcase">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                        
                                        <div className="flex items-center gap-2 mb-4">
                                            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                                            <h4 className="text-sm font-bold text-text-primary pr-10">Baris Showcase #{index + 1}</h4>
                                        </div>
                                        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="sm:col-span-2">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Judul Etalase Utama</label>
                                                <input type="text" value={showcase.title} onChange={e => handleArrayChange('featuredCategories', index, 'title', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary focus:border-emerald-400 text-sm shadow-inner" placeholder="Contoh: Featured Products" />
                                            </div>
                                            <div className="sm:col-span-2 md:col-span-2">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Sub Judul (Aksen Warna)</label>
                                                <input type="text" value={showcase.subtitle} onChange={e => handleArrayChange('featuredCategories', index, 'subtitle', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary focus:border-emerald-400 text-sm shadow-inner" placeholder="Contoh: Our Collection" />
                                            </div>
                                            <div className="sm:col-span-2 md:col-span-3">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Kategori Yang Ditampilkan</label>
                                                <select value={showcase.categorySlug} onChange={e => handleArrayChange('featuredCategories', index, 'categorySlug', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm focus:border-emerald-400 appearance-none cursor-pointer">
                                                    <option value="all">Tampilkan Semua Kategori (Campur)</option>
                                                    <option value="box-mod">Hanya Box Mod</option>
                                                    <option value="pod-system">Hanya Pod System</option>
                                                    <option value="disposable">Hanya Disposable Pods</option>
                                                    <option value="e-liquid-freebase">Hanya E-Liquid Freebase</option>
                                                    <option value="e-liquid-salt-nic">Hanya E-Liquid Salt Nic</option>
                                                    <option value="accessories">Hanya Aksesoris</option>
                                                </select>
                                            </div>
                                            <div className="sm:col-span-2 md:col-span-1">
                                                <label className="block text-xs font-medium text-text-secondary mb-1.5">Batas Jumlah</label>
                                                <select value={showcase.limit} onChange={e => handleArrayChange('featuredCategories', index, 'limit', Number(e.target.value))} className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm focus:border-emerald-400 appearance-none cursor-pointer">
                                                    <option value={4}>4 Produk</option>
                                                    <option value={6}>6 Produk</option>
                                                    <option value={8}>8 Produk</option>
                                                    <option value={10}>10 Produk</option>
                                                    <option value={12}>12 Produk</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {settings.featuredCategories.length === 0 && (
                                    <div className="text-center py-6 border-2 border-dashed border-border rounded-2xl text-text-secondary text-sm mt-4">Peringatan: Beranda web tidak akan menampilkan daftar produk apapun.</div>
                                )}
                            </div>
                        </div>

                        {/* Section: Promo */}
                        <div className="border-t border-border pt-8">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg md:text-xl font-bold text-text-primary">Daftar Banner Promo</h3>
                                <button onClick={() => addArrayItem('promos', { title: 'New Promo', code: 'NEWCODE' })} className="bg-accent/10 text-accent border border-accent/20 hover:bg-accent hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Tambah Promo
                                </button>
                            </div>
                            <p className="text-text-secondary text-xs mb-6">Rentetan kotak banner promo spesial, biasanya letaknya di bawah katalog pilihan.</p>
                            
                            <div className="grid lg:grid-cols-2 gap-4">
                                {settings.promos.map((promo, index) => (
                                    <div key={promo.id} className="bg-dark/50 p-5 rounded-2xl border border-border/50 relative group">
                                        <button onClick={() => removeArrayItem('promos', promo.id)} className="absolute top-4 right-4 text-text-secondary opacity-0 group-hover:opacity-100 hover:text-red-400 p-1 transition-all bg-dark rounded-md border border-border" title="Hapus Promo">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                        </button>
                                        
                                        <h4 className="text-sm font-bold text-accent mb-4 pr-10">Promo #{index + 1}</h4>
                                        <div className="space-y-3">
                                            <div>
                                                <label className="block text-xs font-medium text-text-secondary mb-1">Judul Potongan / Promo</label>
                                                <input type="text" value={promo.title} onChange={e => handleArrayChange('promos', index, 'title', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2 text-text-primary focus:border-accent text-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-text-secondary mb-1">Kode Kupon Formatted</label>
                                                <input type="text" value={promo.code} onChange={e => handleArrayChange('promos', index, 'code', e.target.value)} className="w-full bg-dark border border-border rounded-lg px-3 py-2 text-text-primary focus:border-accent font-mono text-sm uppercase" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-text-secondary mb-1">Gambar Alat Promo</label>
                                                <input type="file" className="text-xs text-text-secondary file:py-1 file:px-2 file:rounded-md file:bg-surface file:text-text-primary file:border-border w-full" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {settings.promos.length === 0 && (
                                <div className="text-center py-6 border-2 border-dashed border-border rounded-2xl text-text-secondary text-sm mt-4">Belum ada promo berjalan.</div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'about' && (
                    <div className="space-y-8 relative z-10 animate-fade-in">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h3 className="text-lg md:text-xl font-bold text-text-primary">Blok Teks "Tentang Kami"</h3>
                                <p className="text-text-secondary text-xs mt-1">Tambahkan berbagai paragraf Misi, Visi, Sejarah, atau Peraturan Toko.</p>
                            </div>
                            <button onClick={() => addArrayItem('aboutSections', { title: 'Judul Baru', subtitle: 'Sub-Judul Opsional', content: '' })} className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg> Tambah Blok Baru
                            </button>
                        </div>
                        
                        <div className="space-y-6">
                            {settings.aboutSections.map((section, index) => (
                                <div key={section.id} className="bg-dark/30 border border-border rounded-2xl p-5 md:p-6 relative group">
                                    <button onClick={() => removeArrayItem('aboutSections', section.id)} className="absolute top-4 right-4 text-text-secondary opacity-0 group-hover:opacity-100 hover:text-red-400 p-1.5 transition-all bg-dark rounded-md border border-border" title="Hapus Blok">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                    </button>
                                    <div className="grid md:grid-cols-2 gap-4 mb-4 pr-10">
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1.5">Judul Utama</label>
                                            <input type="text" value={section.title} onChange={e => handleArrayChange('aboutSections', index, 'title', e.target.value)} className="w-full bg-dark border border-border rounded-xl px-4 py-2 text-text-primary focus:border-primary font-bold text-sm" placeholder="Misi Kami..." />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1.5">Sub Judul (Aksen)</label>
                                            <input type="text" value={section.subtitle} onChange={e => handleArrayChange('aboutSections', index, 'subtitle', e.target.value)} className="w-full bg-dark border border-border rounded-xl px-4 py-2 text-text-primary focus:border-primary text-sm" placeholder="Kami membangun sejak..." />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5 flex items-center gap-1">
                                            Isi Konten Narasi Teks Lengkap 
                                            <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" title="Mendukung HTML"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                                        </label>
                                        <textarea 
                                            value={section.content} 
                                            onChange={e => handleArrayChange('aboutSections', index, 'content', e.target.value)} 
                                            rows="5" 
                                            className="w-full bg-dark border border-border rounded-xl px-4 py-3 text-text-primary focus:border-primary text-sm shadow-inner leading-relaxed resize-y"
                                        ></textarea>
                                    </div>
                                </div>
                            ))}
                            {settings.aboutSections.length === 0 && (
                                <div className="text-center py-6 border-2 border-dashed border-border rounded-2xl text-text-secondary text-sm">Halaman About masih kosong.</div>
                            )}
                        </div>
                        
                        {/* Static Single Image Upload for About Page Header */}
                        <div className="pt-6 border-t border-border">
                            <label className="block text-sm font-bold text-text-primary mb-1">Gambar Latar Belakang / Fasilitas</label>
                            <p className="text-text-secondary text-xs mb-3">Foto besar yang akan diletakkan di samping atau atas narasi teks sejarah tokomu.</p>
                            <div className="w-full h-40 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center bg-dark/30 hover:bg-dark/50 transition-colors group cursor-pointer">
                                <svg className="w-8 h-8 text-text-secondary group-hover:text-primary transition-colors mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                <span className="text-sm text-text-secondary group-hover:text-primary transition-colors font-medium">Klik untuk Upload Gambar Layar About</span>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'kontak' && (
                    <div className="space-y-8 relative z-10 animate-fade-in">
                        <div className="grid lg:grid-cols-2 gap-8">
                            
                            {/* Kontak Info Loop */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-text-primary mb-1">Daftar Kanal Kontak</h3>
                                        <p className="text-text-secondary text-xs">Atur Email, Telepon, maupun Sosial Media toko.</p>
                                    </div>
                                    <button onClick={() => addArrayItem('contacts', { type: 'link', value: '' })} className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 h-fit shrink-0">
                                        + Tambah
                                    </button>
                                </div>
                                
                                <div className="space-y-3">
                                    {settings.contacts.map((contact, index) => {
                                        const typeInfo = getContactIconInfo(contact.type);
                                        return (
                                            <div key={contact.id} className="flex gap-2 relative group">
                                                {/* Select Type */}
                                                <div className="relative">
                                                    <select 
                                                        value={contact.type} 
                                                        onChange={e => handleArrayChange('contacts', index, 'type', e.target.value)}
                                                        className="h-full bg-dark border border-border rounded-xl pl-9 pr-8 text-text-primary text-xs focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                                                    >
                                                        <option value="email">Email</option>
                                                        <option value="phone">Telepon / Whatsapp</option>
                                                        <option value="instagram">Instagram</option>
                                                        <option value="facebook">Facebook</option>
                                                        <option value="link">Other Link</option>
                                                    </select>
                                                    <svg className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={typeInfo.icon} />
                                                    </svg>
                                                </div>

                                                {/* Input Value */}
                                                <div className="flex-1 relative">
                                                    <input 
                                                        type="text" 
                                                        value={contact.value} 
                                                        onChange={e => handleArrayChange('contacts', index, 'value', e.target.value)}
                                                        placeholder={typeInfo.label + "..."}
                                                        className="w-full bg-dark border border-border rounded-xl px-3 py-2 text-text-primary text-sm focus:border-primary" 
                                                    />
                                                </div>

                                                {/* Delete */}
                                                <button onClick={() => removeArrayItem('contacts', contact.id)} className="w-10 flex items-center justify-center shrink-0 border border-border rounded-xl text-text-secondary hover:text-red-400 hover:border-red-400/30 hover:bg-red-400/10 transition-colors" title="Hapus Kontak">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                                </button>
                                            </div>
                                        );
                                    })}
                                    {settings.contacts.length === 0 && <p className="text-xs text-text-secondary italic">Tidak ada list kontak aktif.</p>}
                                </div>
                            </div>
                            
                            {/* Maps Single Component */}
                            <div>
                                <h3 className="text-lg font-bold text-text-primary mb-1">Google Maps Embed</h3>
                                <p className="text-text-secondary text-xs mb-4">Sisipkan kode URL Iframe dari lokasi Toko Pusat (Tampil di peta utama).</p>
                                
                                <div>
                                    <textarea 
                                        name="mapsEmbed" 
                                        value={settings.mapsEmbed} 
                                        onChange={handleChange} 
                                        rows="6" 
                                        className="w-full bg-dark border border-border rounded-xl px-4 py-3 text-text-secondary/70 hover:text-text-secondary text-[0.6875rem] font-mono focus:text-text-primary focus:border-primary shadow-inner resize-none transition-colors"
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer Save Button Fixed in every tab */}
                <div className="mt-10 pt-6 border-t border-border flex justify-end">
                    <button className="bg-primary text-on-primary font-bold px-8 py-3 rounded-xl hover:bg-primary-hover transition-colors flex items-center gap-2 text-sm max-w-full justify-center w-full sm:w-auto">
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                        Simpan Semua Pengaturan
                    </button>
                </div>
            </div>
            
            <style jsx>{`
                .animate-fade-in {
                    animation: fadeIn 0.4s ease-out forwards;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </AdminLayout>
    );
}
