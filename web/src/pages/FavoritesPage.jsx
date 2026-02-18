import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function FavoritesPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const res = await api.get('/favorites');
            setFavorites(res.data.data.favorites);
        } catch (err) {
            toast.error('Failed to load favorites');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchFavorites(); }, []);

    const handleRemove = async (productId, e) => {
        e.stopPropagation();
        try {
            await api.delete(`/favorites/${productId}`);
            setFavorites(prev => prev.filter(f => f.id !== productId));
            toast.success('Removed from favorites');
        } catch {
            toast.error('Failed to remove');
        }
    };

    if (loading) {
        return (
            <div className="container">
                <div className="loading-spinner"><div className="spinner" /></div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="page-header">
                <h1>❤️ My Favorites</h1>
                <p>{favorites.length} saved {favorites.length === 1 ? 'product' : 'products'}</p>
            </div>

            {favorites.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">💔</div>
                    <h3>No favorites yet</h3>
                    <p>Start exploring and save products you love</p>
                    <button onClick={() => navigate('/products')} className="btn btn-primary">
                        Browse Products
                    </button>
                </div>
            ) : (
                <div className="products-grid">
                    {favorites.map(product => (
                        <div
                            key={product.id}
                            className="product-card animate-fade-in-up"
                            onClick={() => navigate(`/products/${product.id}`)}
                            role="button"
                            tabIndex={0}
                        >
                            <div className="product-card-image-wrapper">
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="product-card-image"
                                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&q=80'; }}
                                />
                                <span className="product-card-badge">{product.category}</span>
                                <button
                                    className="product-card-fav active"
                                    onClick={(e) => handleRemove(product.id, e)}
                                    aria-label="Remove from favorites"
                                >
                                    <Trash2 size={14} color="#ff6b9d" />
                                </button>
                            </div>
                            <div className="product-card-body">
                                <div className="product-card-category">{product.category}</div>
                                <h3 className="product-card-title">{product.title}</h3>
                                <p className="product-card-desc">{product.description}</p>
                                <div className="product-card-footer">
                                    <div className="product-price">${product.price.toFixed(2)}</div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Saved {new Date(product.favorited_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ height: 60 }} />
        </div>
    );
}
