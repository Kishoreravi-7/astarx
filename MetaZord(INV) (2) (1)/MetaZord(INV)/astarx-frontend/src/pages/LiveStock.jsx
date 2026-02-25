import React, { useState, useEffect } from 'react';
import { getProducts, expiryAlerts } from '../services/api';
import axios from 'axios';

const LiveStock = () => {
    const [products, setProducts] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [seasonalAdvice, setSeasonalAdvice] = useState('');
    const [stats, setStats] = useState({
        total: 0,
        lowStock: 0,
        expiryRisk: 0
    });

    useEffect(() => {
        fetchData();
        fetchSeasonalAdvice();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const [productsRes, alertsRes] = await Promise.all([
                getProducts(),
                expiryAlerts()
            ]);

            const productsData = productsRes.data;
            const alertsData = alertsRes.data;

            setProducts(productsData);
            setAlerts(alertsData);

            const lowStockCount = productsData.filter(p => p.current_stock <= p.low_stock_limit && p.current_stock > 0).length;

            setStats({
                total: productsData.length,
                lowStock: lowStockCount,
                expiryRisk: alertsData.length
            });
        } catch (error) {
            console.error("Error fetching inventory data:", error);
        }
    };

    const fetchSeasonalAdvice = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/ai_analytics');
            if (res.data.analysis) {
                const lines = res.data.analysis.split('\n');
                setSeasonalAdvice(lines[0].replace('🗓️ ', '').replace('SEASONAL CLIMATE OUTLOOK:', '').trim());
            }
        } catch (error) {
            console.log("AI Banner fetch failed");
        }
    };

    const filteredProducts = products.filter(p =>
        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.product_code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="live-stock-content">
            <div className="stats-grid">
                <div className="stat-card animate-item" style={{ borderLeft: '4px solid var(--primary-color)' }}>
                    <h3>Total Inventory</h3>
                    <div className="value">{stats.total}</div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '5px' }}>Unique Medicine Types</p>
                </div>
                <div className="stat-card animate-item" style={{ borderLeft: '4px solid #f59e0b', animationDelay: '0.1s' }}>
                    <h3>Stock Shortage</h3>
                    <div className="value" style={{ color: '#f59e0b' }}>{stats.lowStock}</div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '5px' }}>Below Safety Threshold</p>
                </div>
                <div className="stat-card animate-item" style={{ borderLeft: '4px solid var(--accent-red)', animationDelay: '0.2s' }}>
                    <h3>Expiry Risk</h3>
                    <div className="value" style={{ color: 'var(--accent-red)' }}>{stats.expiryRisk}</div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '5px' }}>Items Expiring &lt; 30 Days</p>
                </div>
            </div>

            <div className="table-container animate-item" style={{ animationDelay: '0.3s' }}>
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ color: 'var(--text-light)', fontWeight: 700, letterSpacing: '-0.5px' }}>
                            <i className="fas fa-layer-group" style={{ marginRight: '10px', color: 'var(--primary-color)' }}></i> Warehouse Stock Control
                        </h3>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div style={{ position: 'relative' }}>
                                <i className="fas fa-search" style={{ position: 'absolute', left: '15px', top: '12px', color: 'var(--text-muted)' }}></i>
                                <input
                                    type="text"
                                    placeholder="Filter by name..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ background: 'rgba(15, 23, 42, 0.4)', border: '1px solid var(--glass-border)', borderRadius: '12px', color: 'white', padding: '0.6rem 1rem 0.6rem 2.5rem', width: '320px' }}
                                />
                            </div>
                            <a href="http://localhost:5000/api/export/inventory" className="btn-login" style={{ marginTop: 0, padding: '0 1.5rem', width: 'auto', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)', height: '42px', boxShadow: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <i className="fas fa-file-download" style={{ marginRight: '8px' }}></i> EXPORT CSV
                            </a>
                        </div>
                    </div>

                    {seasonalAdvice && (
                        <div id="seasonalBanner" style={{ background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.08), rgba(0, 242, 254, 0.02))', border: '1px solid rgba(79, 172, 254, 0.2)', borderRadius: '16px', padding: '1.2rem', display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <div style={{ background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', color: '#0b1120', width: '48px', height: '48px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '1.2rem', boxShadow: '0 8px 20px rgba(79, 172, 254, 0.3)' }}>
                                <i className="fas fa-wind"></i>
                            </div>
                            <div style={{ flexGrow: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' }}>
                                    <span style={{ color: 'var(--primary-color)', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px' }}>AI WEATHER INSIGHT</span>
                                    <span className="badge" style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--primary-color)', fontSize: '0.6rem', padding: '2px 8px' }}>LIVE ANALYSIS</span>
                                </div>
                                <p style={{ fontSize: '0.85rem', color: '#f1f5f9', fontWeight: 500 }}>{seasonalAdvice}</p>
                            </div>
                            <a href="/inventory/ai_report" className="btn-login" style={{ background: 'transparent', border: '1px solid var(--secondary-color)', color: 'var(--secondary-color)', padding: '0.5rem 1rem', fontSize: '0.75rem', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                AI STRATEGY <i className="fas fa-chevron-right" style={{ fontSize: '0.6rem' }}></i>
                            </a>
                        </div>
                    )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr>
                                <th style={{ paddingLeft: '2rem' }}>ID/CODE</th>
                                <th>MEDICINE NAME</th>
                                <th>BATCH</th>
                                <th>EXPIRY</th>
                                <th>CATEGORY</th>
                                <th>STOCK LEVEL</th>
                                <th>UNIT PRICE</th>
                                <th style={{ textAlign: 'center' }}>STATUS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((p, index) => {
                                const expiryData = alerts.find(a => a.id === p.id);
                                const isExpired = expiryData && new Date(p.expiry_date) <= new Date();
                                const isNearExpiry = expiryData && !isExpired;
                                const isEmpty = p.current_stock <= 0;
                                const isLow = p.current_stock <= p.low_stock_limit && p.current_stock > 0;

                                let statusLabel = 'In Stock';
                                let badgeClass = 'badge-good';
                                let rowStyle = {};

                                if (isExpired) {
                                    statusLabel = 'EXPIRED';
                                    badgeClass = 'badge-expired';
                                    rowStyle = { background: 'rgba(239, 68, 68, 0.05)' };
                                } else if (isNearExpiry) {
                                    statusLabel = 'Expiring Soon';
                                    badgeClass = 'badge-low';
                                } else if (isEmpty) {
                                    statusLabel = 'Out of Stock';
                                    badgeClass = 'badge-expired';
                                } else if (isLow) {
                                    statusLabel = 'Low Stock';
                                    badgeClass = 'badge-low';
                                }

                                return (
                                    <tr key={index} style={rowStyle}>
                                        <td style={{ paddingLeft: '2rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{p.product_code}</td>
                                        <td style={{ fontWeight: 700, color: 'white' }}>{p.product_name}</td>
                                        <td><span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{p.batch_no || '---'}</span></td>
                                        <td style={{ color: expiryData ? 'var(--accent-red)' : 'inherit', fontWeight: expiryData ? '700' : '500' }}>{p.expiry_date || 'N/A'}</td>
                                        <td><span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{p.category || 'General'}</span></td>
                                        <td style={{ fontWeight: 800, color: 'var(--primary-color)' }}>{p.current_stock} <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400 }}>{p.unit}</span></td>
                                        <td style={{ fontWeight: 700 }}>₹{p.selling_price}</td>
                                        <td style={{ textAlign: 'center' }}><span className={`badge ${badgeClass}`}>{statusLabel}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LiveStock;
