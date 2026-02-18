import { NavLink, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, LogOut, User, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-logo">
                    🛍️ MicroMarket
                </Link>

                <div className="navbar-links">
                    <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <Store size={16} />
                        <span>Products</span>
                    </NavLink>

                    {user && (
                        <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                            <Heart size={16} />
                            <span>Favorites</span>
                        </NavLink>
                    )}

                    {user ? (
                        <>
                            <div className="nav-link" style={{ color: 'var(--text-secondary)', gap: '8px' }}>
                                <img
                                    src={user.avatar}
                                    alt={user.name}
                                    style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid var(--border)' }}
                                />
                                <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user.name.split(' ')[0]}
                                </span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                                <LogOut size={15} />
                                <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
