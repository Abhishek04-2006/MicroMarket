import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ArrowLeft, Package, Tag, User, Calendar } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../hooks/useFavorites';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { favorites, toggleFavorite } = useFavorites(user);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [heartAnim, setHeartAnim] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/products/${id}`);
                setProduct(res.data.data.product);
            } catch (err) {
                toast.error('Product not found');
                navigate('/products');
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id, navigate]);

    const handleFavorite = async () => {
        if (!user) {
            toast.error('Please login to save favorites');
            navigate('/login');
            return;
        }
        setHeartAnim(true);
        setTimeout(() => setHeartAnim(false), 500);
        const result = await toggleFavorite(product.id);
        if (result !== undefined) {
            toast.success(result ? '❤️ Added to favorites' : 'Removed from favorites');
        }
    };

    if (loading) {
        return (
            <div className="product-detail">
                <div className="loading-spinner"><div className="spinner" /></div>
            </div>
        );
    }

    if (!product) return null;

    const isFav = favorites.has(product.id);
    const stockStatus = product.stock === 0 ? { label: 'Out of Stock', cls: 'out-of-stock' }
        : product.stock < 10 ? { label: `Only ${product.stock} left`, cls: 'low-stock' }
            : { label: `${product.stock} in stock`, cls: 'in-stock' };

    return (
        <div className="product-detail animate-fade-in">
            <Link to="/products" className="back-btn">
                <ArrowLeft size={16} /> Back to Products
            </Link>

            <div className="product-detail-grid">
                {/* Image */}
                <div>
                    <img
                        src={product.image}
                        alt={product.title}
                        className="product-detail-image"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80'; }}
                    />
                </div>

                {/* Info */}
                <div className="product-detail-info">
                    <span className="product-detail-category">{product.category}</span>
                    <h1 className="product-detail-title">{product.title}</h1>
                    <div className="product-detail-price">${product.price.toFixed(2)}</div>
                    <p className="product-detail-desc">{product.description}</p>

                    {/* Meta */}
                    <div className="product-detail-meta">
                        <div className="meta-row">
                            <span className="meta-label"><Package size={14} style={{ display: 'inline', marginRight: 6 }} />Stock</span>
                            <span className={`stock-badge ${stockStatus.cls}`}>
                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 4 }} />
                                {stockStatus.label}
                            </span>
                        </div>
                        <div className="meta-row">
                            <span className="meta-label"><Tag size={14} style={{ display: 'inline', marginRight: 6 }} />Category</span>
                            <span className="meta-value">{product.category}</span>
                        </div>
                        <div className="meta-row">
                            <span className="meta-label"><Calendar size={14} style={{ display: 'inline', marginRight: 6 }} />Listed</span>
                            <span className="meta-value">{new Date(product.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>

                    {/* Seller */}
                    {product.seller_name && (
                        <div className="seller-info">
                            <img
                                src={product.seller_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${product.seller_name}`}
                                alt={product.seller_name}
                                className="seller-avatar"
                                onError={(e) => { e.target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${product.seller_name}`; }}
                            />
                            <div>
                                <div className="seller-name">{product.seller_name}</div>
                                <div className="seller-label">Seller</div>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="product-detail-actions">
                        <button
                            onClick={handleFavorite}
                            className={`btn ${isFav ? 'btn-danger' : 'btn-secondary'} btn-lg`}
                            style={{ flex: 1 }}
                        >
                            <Heart
                                size={20}
                                fill={isFav ? '#ff4d6d' : 'none'}
                                className={heartAnim ? 'heart-beat' : ''}
                            />
                            {isFav ? 'Saved to Favorites' : 'Save to Favorites'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
