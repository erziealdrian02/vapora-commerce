import { Head, Link } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import VapeStoreLayout from '@/Layouts/VapeStoreLayout';
import ProductCard from '@/Components/ProductCard';
import { useStoreProducts } from '@/mock/db';

export default function Shop() {
    const products = useStoreProducts();
    // Only categories that currently have products, so the filter never lists empty ones
    const CATEGORIES = [...new Set(products.map((p) => p.category))];
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [priceMin, setPriceMin] = useState('');
    const [priceMax, setPriceMax] = useState('');
    const [sortBy, setSortBy] = useState('default');

    const handleCategoryChange = (category) => {
        if (category === 'all') {
            setSelectedCategories([]);
            return;
        }

        setSelectedCategories(prev => {
            if (prev.includes(category)) {
                return prev.filter(c => c !== category);
            } else {
                return [...prev, category];
            }
        });
    };

    const resetFilters = () => {
        setSelectedCategories([]);
        setPriceMin('');
        setPriceMax('');
        setSortBy('default');
    };

    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Filter by category
        if (selectedCategories.length > 0) {
            result = result.filter(p => selectedCategories.includes(p.category));
        }

        // Filter by price
        if (priceMin !== '' && !isNaN(priceMin)) {
            result = result.filter(p => p.price >= parseFloat(priceMin));
        }
        if (priceMax !== '' && !isNaN(priceMax)) {
            result = result.filter(p => p.price <= parseFloat(priceMax));
        }

        // Sort
        if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
        else if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
        else if (sortBy === 'newest') result.sort((a, b) => b.id - a.id);
        else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));

        return result;
    }, [products, selectedCategories, priceMin, priceMax, sortBy]);

    return (
        <VapeStoreLayout>
            <Head title="Shop" />

            {/* Header */}
            <section className="pt-28 pb-8">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-center gap-2 text-sm text-text-secondary mb-6">
                        <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
                        <span className="text-border">/</span>
                        <span className="text-text-primary">Shop</span>
                    </div>
                    <h1 className="text-3xl font-bold text-text-primary">All Products</h1>
                    <p className="text-text-secondary mt-2">Browse our premium collection of vape devices and accessories.</p>
                </div>
            </section>

            {/* Main */}
            <section className="pb-24">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex flex-col lg:flex-row gap-10">
                        {/* Sidebar */}
                        <aside className="lg:w-64 flex-shrink-0">
                            <div className="bg-surface border border-border rounded-2xl p-6 sticky top-24">
                                <h3 className="text-text-primary font-semibold mb-6 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                                    Filters
                                </h3>

                                <div className="mb-8">
                                    <h4 className="text-text-primary text-sm font-medium mb-4">Category</h4>
                                    <div className="space-y-3">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={selectedCategories.length === 0} 
                                                onChange={() => handleCategoryChange('all')}
                                                className="w-4 h-4 rounded border-border bg-dark text-primary focus:ring-primary focus:ring-offset-0 accent-primary" 
                                            />
                                            <span className="text-text-secondary text-sm">All Products</span>
                                        </label>
                                        {CATEGORIES.map(category => (
                                            <label key={category} className="flex items-center gap-3 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedCategories.includes(category)}
                                                    onChange={() => handleCategoryChange(category)}
                                                    className="w-4 h-4 rounded border-border bg-dark accent-primary" 
                                                />
                                                <span className="text-text-secondary text-sm">{category}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <h4 className="text-text-primary text-sm font-medium mb-4">Price Range</h4>
                                    <div className="flex gap-3">
                                        <input 
                                            type="number" 
                                            placeholder="Min" 
                                            value={priceMin}
                                            onChange={(e) => setPriceMin(e.target.value)}
                                            className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm placeholder-text-secondary focus:outline-none focus:border-primary transition-colors" 
                                        />
                                        <input 
                                            type="number" 
                                            placeholder="Max" 
                                            value={priceMax}
                                            onChange={(e) => setPriceMax(e.target.value)}
                                            className="w-full bg-dark border border-border rounded-lg px-3 py-2.5 text-text-primary text-sm placeholder-text-secondary focus:outline-none focus:border-primary transition-colors" 
                                        />
                                    </div>
                                </div>

                                <button onClick={resetFilters} className="w-full border border-border text-text-secondary text-sm py-2.5 rounded-lg hover:border-text-secondary hover:text-text-primary transition-colors">
                                    Reset Filters
                                </button>
                            </div>
                        </aside>

                        {/* Products */}
                        <div className="flex-1">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-surface border border-border rounded-xl p-4 mb-8 gap-4">
                                <span className="text-text-secondary text-sm">
                                    Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                                </span>
                                <div className="flex items-center gap-3">
                                    <label className="text-text-secondary text-sm">Sort by:</label>
                                    <select 
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="bg-dark border border-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-primary cursor-pointer"
                                    >
                                        <option value="default">Default</option>
                                        <option value="price-asc">Price: Low to High</option>
                                        <option value="price-desc">Price: High to Low</option>
                                        <option value="newest">Newest First</option>
                                        <option value="name">Name A-Z</option>
                                    </select>
                                </div>
                            </div>

                            {filteredProducts.length > 0 ? (
                                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-7">
                                    {filteredProducts.map(product => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-24">
                                    <svg className="w-14 h-14 text-border mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                    <h3 className="text-text-primary font-semibold mb-2">No products found</h3>
                                    <p className="text-text-secondary text-sm">Try adjusting your filters.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </VapeStoreLayout>
    );
}
