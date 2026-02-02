import React, { useState, useEffect } from 'react';
import { UserPlus, Users, Trash2, ShieldCheck, Loader2 } from 'lucide-react';

const Admin = ({ token }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', password: '', is_admin: false, expire_years: 1 });
    const [msg, setMsg] = useState('');

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setUsers(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAddUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg('');
        try {
            const res = await fetch('http://localhost:8000/admin/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newUser)
            });
            if (res.ok) {
                setMsg('Kullanıcı başarıyla eklendi');
                setNewUser({ username: '', password: '', is_admin: false, expire_years: 1 });
                fetchUsers();
            } else {
                const data = await res.json();
                setMsg(data.detail || 'Hata oluştu');
            }
        } catch (err) {
            setMsg('Sunucu hatası');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '2rem 5%' }}>
            <h1 style={{ marginBottom: '2rem' }}>Yönetim Paneli</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr', gap: '2rem' }}>

                {/* Add User Form */}
                <div className="glass-card animate-fade-in">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <UserPlus size={20} /> Yeni Kullanıcı
                    </h3>

                    <form onSubmit={handleAddUser} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Kullanıcı Adı</label>
                            <input
                                type="text"
                                className="input-field"
                                value={newUser.username}
                                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Şifre</label>
                            <input
                                type="password"
                                className="input-field"
                                value={newUser.password}
                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>Süre Eksilmesi (Yıl)</label>
                            <select
                                className="input-field"
                                value={newUser.expire_years}
                                onChange={(e) => setNewUser({ ...newUser, expire_years: parseInt(e.target.value) })}
                            >
                                {[1, 2, 3, 5, 10].map(y => <option key={y} value={y} style={{ backgroundColor: '#1a1a1c' }}>{y} Yıl</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                checked={newUser.is_admin}
                                onChange={(e) => setNewUser({ ...newUser, is_admin: e.target.checked })}
                            />
                            <label style={{ fontSize: '0.9rem' }}>Admin Yetkisi</label>
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '1rem' }}>
                            {loading ? <Loader2 className="animate-spin" /> : 'Kullanıcı Oluştur'}
                        </button>
                        {msg && <p style={{ textAlign: 'center', fontSize: '0.9rem', color: msg.includes('başarıyla') ? 'var(--primary)' : '#ff4444' }}>{msg}</p>}
                    </form>
                </div>

                {/* User List */}
                <div className="glass-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users size={20} /> Mevcut Kullanıcılar
                    </h3>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                                    <th style={{ padding: '1rem', color: '#a1a1aa' }}>Kullanıcı</th>
                                    <th style={{ padding: '1rem', color: '#a1a1aa' }}>Admin</th>
                                    <th style={{ padding: '1rem', color: '#a1a1aa' }}>Sonlanma Tarihi</th>
                                    <th style={{ padding: '1rem', color: '#a1a1aa' }}>Durum</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem' }}>{u.username}</td>
                                        <td style={{ padding: '1rem' }}>{u.is_admin ? <ShieldCheck size={18} color="var(--primary)" /> : '-'}</td>
                                        <td style={{ padding: '1rem' }}>{new Date(u.expire_date).toLocaleDateString()}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{ padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', background: u.is_active ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255,0,0,0.1)', color: u.is_active ? '#44ff44' : '#ff4444' }}>
                                                {u.is_active ? 'Aktif' : 'Pasif'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Admin;
