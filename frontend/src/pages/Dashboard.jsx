import React, { useState } from 'react';
import { Search, Database, Calendar, ExternalLink, Loader2 } from 'lucide-react';
import { format, subMonths } from 'date-fns';

const Dashboard = ({ token }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [scraping, setScraping] = useState(false);
    const [startDate, setStartDate] = useState(format(subMonths(new Date(), 1), 'dd.MM.yyyy'));
    const [endDate, setEndDate] = useState(format(new Date(), 'dd.MM.yyyy'));
    const [scrapeMsg, setScrapeMsg] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query) return;
        setSearching(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/search`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ query, limit: 12 })
            });
            const data = await res.json();
            setResults(data);
        } catch (err) {
            console.error(err);
        } finally {
            setSearching(false);
        }
    };

    const handleScrape = async () => {
        setScraping(true);
        setScrapeMsg('Veriler çekiliyor, lütfen bekleyin...');
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/scrape`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ start_date: startDate, end_date: endDate })
            });
            const data = await res.json();
            setScrapeMsg(`${data.count} yeni makale başarıyla eklendi.`);
        } catch (err) {
            setScrapeMsg('Veri çekme sırasında bir hata oluştu.');
        } finally {
            setScraping(false);
        }
    };

    return (
        <div style={{ padding: '2rem 5%' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>

                {/* Left Column: Search */}
                <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <div className="glass-card" style={{ marginBottom: '2rem' }}>
                        <h1 style={{ marginBottom: '1.5rem', fontSize: '2.5rem' }}>Resmi Gazete Zekası</h1>
                        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
                            <div style={{ position: 'relative', flex: 1 }}>
                                <Search style={{ position: 'absolute', left: '15px', top: '15px', color: '#a1a1aa' }} size={20} />
                                <input
                                    type="text"
                                    className="input-field"
                                    placeholder="Mevzuat, karar veya konu ara..."
                                    style={{ padding: '1rem 1rem 1rem 3rem', fontSize: '1.1rem' }}
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ padding: '0 2rem' }}>
                                {searching ? <Loader2 className="animate-spin" /> : 'Ara'}
                            </button>
                        </form>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {results.map((item, idx) => (
                            <div key={idx} className="glass-card" style={{ padding: '1.5rem', transition: 'transform 0.2s' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: '600' }}>{item.date}</span>
                                    <Database size={16} color="#a1a1aa" />
                                </div>
                                <h3 style={{ fontSize: '1.1rem', lineHeight: '1.4', marginBottom: '1rem' }}>{item.title}</h3>
                                <a
                                    href={item.link}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: 'var(--secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}
                                >
                                    Kaynağa Git <ExternalLink size={14} />
                                </a>
                            </div>
                        ))}
                        {results.length === 0 && !searching && (
                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#a1a1aa' }}>
                                Arama sonuçları burada görünecek.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Scrape Controls */}
                <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <div className="glass-card">
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Calendar size={20} /> Veri Kaynakları
                        </h3>
                        <p style={{ color: '#a1a1aa', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                            Resmi Gazete verilerini güncellemek için tarih aralığı seçin.
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: '#a1a1aa', display: 'block', marginBottom: '0.4rem' }}>Başlangıç</label>
                                <input type="text" className="input-field" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: '#a1a1aa', display: 'block', marginBottom: '0.4rem' }}>Bitiş</label>
                                <input type="text" className="input-field" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                            </div>
                        </div>

                        <button
                            className="btn-primary"
                            style={{ width: '100%', padding: '1rem' }}
                            onClick={handleScrape}
                            disabled={scraping}
                        >
                            {scraping ? <Loader2 className="animate-spin" /> : 'Verileri Güncelle'}
                        </button>

                        {scrapeMsg && (
                            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0, 229, 255, 0.05)', borderRadius: '10px', fontSize: '0.85rem', color: 'var(--primary)', textAlign: 'center' }}>
                                {scrapeMsg}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
