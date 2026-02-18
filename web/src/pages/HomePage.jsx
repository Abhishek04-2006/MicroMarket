import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Shield, Zap, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
    { icon: <ShoppingBag size={24} />, title: 'Curated Products', desc: 'Handpicked items from trusted sellers worldwide.' },
    { icon: <Shield size={24} />, title: 'Secure Shopping', desc: 'Your data is protected with enterprise-grade security.' },
    { icon: <Zap size={24} />, title: 'Lightning Fast', desc: 'Browse and discover products at blazing speed.' },
    { icon: <Star size={24} />, title: 'Save Favorites', desc: 'Bookmark products you love and revisit anytime.' },
];

export default function HomePage() {
    const { user } = useAuth();

    return (
        <div>
            {/* Hero */}
            <section className="hero">
                <h1 className="hero-title">
                    Discover Amazing<br />
                    <span className="gradient-text">Products</span>
                </h1>
                <p className="hero-subtitle">
                    Your micro marketplace for unique, quality products from independent sellers. Find something you'll love.
                </p>
                <div className="hero-actions">
                    <Link to="/products" className="btn btn-primary btn-lg">
                        Browse Products <ArrowRight size={18} />
                    </Link>
                    {!user && (
                        <Link to="/register" className="btn btn-secondary btn-lg">
                            Get Started Free
                        </Link>
                    )}
                </div>
            </section>

            {/* Stats */}
            <div className="stats-bar">
                <div className="stat-item">
                    <div className="stat-value">10+</div>
                    <div className="stat-label">Products</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">6</div>
                    <div className="stat-label">Categories</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">2</div>
                    <div className="stat-label">Sellers</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">100%</div>
                    <div className="stat-label">Secure</div>
                </div>
            </div>

            {/* Features */}
            <section style={{ padding: '80px 24px', maxWidth: 1280, margin: '0 auto' }}>
                <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 800, marginBottom: 48, letterSpacing: '-0.5px' }}>
                    Why Choose <span style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6b9d)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>MicroMarket</span>?
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
                    {features.map((f, i) => (
                        <div key={i} className="card" style={{ padding: 28 }}>
                            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(108, 99, 255, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', marginBottom: 16 }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section style={{ padding: '60px 24px', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 16 }}>Ready to start shopping?</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Join thousands of happy customers today.</p>
                <Link to="/products" className="btn btn-primary btn-lg">
                    Explore Products <ArrowRight size={18} />
                </Link>
            </section>
        </div>
    );
}
