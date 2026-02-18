import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product, isFavorited, onToggleFavorite }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [heartAnim, setHeartAnim] = useState(false);

    const handleFavorite = async (e) => {
        e.stopPropagation();
        if (!user) {
            toast.error('Please login to save favorites');
            navigate('/login');
            return;
        }
        setHeartAnim(true);
        setTimeout(() => setHeartAnim(false), 500);
        const result = await onToggleFavorite(product.id);
        if (result !== undefined) {
            toast.success(result ? '❤️ Added to favorites' : 'Removed from favorites');
        }
    };

    const stockStatus = () => {
        if (product.stock === 0) return { label: 'Out of Stock', cls: 'out-of-stock' };
        if (product.stock < 10) return { label: `Only ${product.stock} left`, cls: 'low-stock' };
        return { label: 'In Stock', cls: 'in-stock' };
    };

    const stock = stockStatus();

    return (
        <div
            className="product-card animate-fade-in-up"
            onClick={() => navigate(`/products/${product.id}`)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/products/${product.id}`)}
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
                    className={`product-card-fav ${isFavorited ? 'active' : ''}`}
                    onClick={handleFavorite}
                    aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                    <Heart
                        size={16}
                        fill={isFavorited ? '#ff6b9d' : 'none'}
                        color={isFavorited ? '#ff6b9d' : '#9090b0'}
                        className={heartAnim ? 'heart-beat' : ''}
                    />
                </button>
            </div>

            <div className="product-card-body">
                <div className="product-card-category">{product.category}</div>
                <h3 className="product-card-title">{product.title}</h3>
                <p className="product-card-desc">{product.description}</p>
                <div className="product-card-footer">
                    <div className="product-price">
                        ${product.price.toFixed(2)}
                    </div>
                    <span className={`stock-badge ${stock.cls}`}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                        {stock.label}
                    </span>
                </div>
            </div>
        </div>
    );
}
