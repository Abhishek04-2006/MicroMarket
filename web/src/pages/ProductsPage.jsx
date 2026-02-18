import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';

export default function ProductsPage() {
    const { user } = useAuth();
    const { favorites, toggleFavorite } = useFavorites(user);
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState({});
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [category, setCategory] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [page, setPage] = useState(1);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => { setPage(1); }, [debouncedSearch, category, sortBy]);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 9, sortBy });
            if (debouncedSearch) params.set('search', debouncedSearch);
            if (category) params.set('category', category);
            const res = await api.get(`/products?${params}`);
            setProducts(res.data.data.products);
            setPagination(res.data.data.pagination);
            if (res.data.data.categories.length) setCategories(res.data.data.categories);
        } catch (err) {
            console.error('Fetch products error:', err);
        } finally {
            setLoading(false);
        }
    }, [page, debouncedSearch, category, sortBy]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const clearFilters = () => {
        setSearch('');
        setCategory('');
        setSortBy('newest');
        setPage(1);
    };

    const hasFilters = search || category || sortBy !== 'newest';

    return (
        <div className="container">
            <div className="page-header">
                <h1>🛍️ Marketplace</h1>
                <p>Discover {pagination.total || 0} amazing products</p>
            </div>

            {/* Search & Filters */}
            <div className="filters-bar">
                <div className="search-bar" style={{ flex: 1, minWidth: 240 }}>
                    <Search size={16} color="var(--text-muted)" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search products..."
                    />
                    {search && (
                        <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                            <X size={14} />
                        </button>
                    )}
                </div>

                <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                </select>

                {hasFilters && (
                    <button onClick={clearFilters} className="btn btn-ghost btn-sm">
                        <X size={14} /> Clear
                    </button>
                )}
            </div>

            {/* Category chips */}
            {categories.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
                    <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All</button>
                    {categories.map(c => (
                        <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c === category ? '' : c)}>
                            {c}
                        </button>
                    ))}
                </div>
            )}

            {/* Products Grid */}
            {loading ? (
                <div className="products-grid">
                    {Array(9).fill(0).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            ) : products.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🔍</div>
                    <h3>No products found</h3>
                    <p>Try adjusting your search or filters</p>
                    <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
                </div>
            ) : (
                <div className="products-grid">
                    {products.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            isFavorited={favorites.has(product.id)}
                            onToggleFavorite={toggleFavorite}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="pagination">
                    <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={!pagination.hasPrev}>
                        ←
                    </button>
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                        <button
                            key={p}
                            className={`page-btn ${p === page ? 'active' : ''}`}
                            onClick={() => setPage(p)}
                        >
                            {p}
                        </button>
                    ))}
                    <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNext}>
                        →
                    </button>
                </div>
            )}

            <div style={{ height: 60 }} />
        </div>
    );
}
