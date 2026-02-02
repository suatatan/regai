import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, Shield, Search } from 'lucide-react';

const Navbar = ({ user, setToken }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        setToken(null);
        navigate('/login');
    };

    return (
        <nav className="nav-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <h2 style={{ background: 'linear-gradient(to right, #00e5ff, #7000ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 'bold' }}>
                    REG AI
                </h2>
            </div>

            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <Link to="/" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={18} /> Arama
                </Link>

                {user?.is_admin && (
                    <Link to="/admin" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Shield size={18} /> Admin
                    </Link>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '2rem' }}>
                    <span style={{ color: '#a1a1aa', fontSize: '0.9rem' }}>{user?.username}</span>
                    <button onClick={handleLogout} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
                        <LogOut size={16} /> Çıkış
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
