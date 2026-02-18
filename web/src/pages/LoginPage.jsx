import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};
        if (!form.email) newErrors.email = 'Email is required';
        if (!form.password) newErrors.password = 'Password is required';
        if (Object.keys(newErrors).length) { setErrors(newErrors); return; }

        setLoading(true);
        try {
            await login(form.email, form.password);
            toast.success('Welcome back! 🎉');
            navigate('/products');
        } catch (err) {
            const msg = err.response?.data?.message || 'Login failed';
            toast.error(msg);
            if (msg.includes('email') || msg.includes('password')) {
                setErrors({ email: ' ', password: 'Invalid email or password' });
            }
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (email) => {
        setForm({ email, password: 'password123' });
        setErrors({});
    };

    return (
        <div className="auth-page">
            <div className="auth-card animate-fade-in-up">
                <div className="auth-logo">
                    <h1>🛍️ MicroMarket</h1>
                    <p>Sign in to your account</p>
                </div>

                {/* Demo credentials */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                    <button onClick={() => fillDemo('alice@marketplace.com')} className="btn btn-ghost btn-sm" style={{ flex: 1, fontSize: '0.75rem' }}>
                        Demo: Alice
                    </button>
                    <button onClick={() => fillDemo('bob@marketplace.com')} className="btn btn-ghost btn-sm" style={{ flex: 1, fontSize: '0.75rem' }}>
                        Demo: Bob
                    </button>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <div className="search-bar" style={{ padding: '0 12px' }}>
                            <Mail size={16} color="var(--text-muted)" />
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="alice@marketplace.com"
                                autoComplete="email"
                            />
                        </div>
                        {errors.email && errors.email.trim() && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="search-bar" style={{ padding: '0 12px' }}>
                            <Lock size={16} color="var(--text-muted)" />
                            <input
                                type={showPass ? 'text' : 'password'}
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                autoComplete="current-password"
                            />
                            <button type="button" onClick={() => setShowPass(!showPass)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && <span className="form-error">{errors.password}</span>}
                    </div>

                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                        {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                                Signing in...
                            </span>
                        ) : 'Sign In'}
                    </button>
                </form>

                <p className="auth-switch" style={{ marginTop: 24 }}>
                    Don't have an account? <Link to="/register">Sign up free</Link>
                </p>
            </div>
        </div>
    );
}
