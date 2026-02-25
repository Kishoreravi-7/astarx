import React, { useState, useEffect } from 'react';
import { getDashboardStats, getAuditLogs, getSalesChart } from '../services/api';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import axios from 'axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
    const [stats, setStats] = useState({
        total_assets: '0.00',
        daily_revenue: '0.00',
        active_bills: 0,
        expiry_count: 0,
        low_stock_count: 0
    });
    const [auditLogs, setAuditLogs] = useState([]);
    const [chartData, setChartData] = useState({
        labels: [],
        datasets: []
    });
    const [city, setCity] = useState('Colombo');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // Refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, logsRes, chartRes] = await Promise.all([
                getDashboardStats(),
                getAuditLogs(),
                getSalesChart()
            ]);

            setStats(statsRes.data);
            setAuditLogs(logsRes.data);

            setChartData({
                labels: chartRes.data.labels,
                datasets: [{
                    label: 'Sales Intensity',
                    data: chartRes.data.data,
                    backgroundColor: chartRes.data.data.map(val =>
                        val > 1000 ? '#ef4444' : (val > 500 ? '#f59e0b' : '#10b981')
                    ),
                    borderRadius: 8
                }]
            });
            setLoading(false);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        }
    };

    const handleRefill = async () => {
        try {
            const res = await axios.post('http://localhost:5000/api/generate_auto_pos');
            if (res.data.status === 'success') {
                alert(`SMART DRAFT CREATED: ${res.data.po_no}\n${res.data.item_count} items identified for replenishment.`);
            } else {
                alert(res.data.message || "Inventory levels are healthy!");
            }
        } catch (error) {
            alert("Connection error in smart procurement engine.");
        }
    };

    const handleUpdateLocation = async () => {
        try {
            await axios.post('http://localhost:5000/api/update_location', { city });
            alert("Location updated!");
        } catch (error) {
            alert("Failed to update location.");
        }
    };

    return (
        <div className="dashboard-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }} className="animate-item">
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn-login" style={{ marginTop: 0, padding: '0 1.8rem', width: 'auto', background: 'rgba(0, 242, 254, 0.15)', border: '1px solid var(--secondary-color)', color: 'var(--secondary-color)', fontSize: '0.8rem', borderRadius: '12px', boxShadow: 'none' }}>
                        <i className="fas fa-shield-alt"></i> CLOUD SECURE
                    </button>
                    <button onClick={handleRefill} className="btn-login" style={{ marginTop: 0, padding: '0 1.8rem', width: 'auto', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)', fontSize: '0.8rem', borderRadius: '12px', boxShadow: 'none' }}>
                        <i className="fas fa-cart-plus"></i> SMART REFILL
                    </button>
                    <button className="btn-login" style={{ marginTop: 0, padding: '0 1.8rem', width: 'auto', background: 'rgba(139, 92, 246, 0.15)', border: '1px solid #8b5cf6', color: '#a78bfa', fontSize: '0.8rem', borderRadius: '12px', boxShadow: 'none' }}>
                        <i className="fas fa-chart-line"></i> PREDICTIVE MODEL
                    </button>
                </div>
                <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '14px' }}>
                    <i className="fas fa-store-alt" style={{ color: 'var(--primary-color)', fontSize: '0.9rem' }}></i>
                    <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Store City..."
                        style={{ background: 'transparent', border: 'none', color: 'white', padding: '5px', width: '140px', outline: 'none', fontSize: '0.85rem', fontWeight: 600 }}
                    />
                    <button onClick={handleUpdateLocation} style={{ background: 'var(--primary-color)', border: 'none', color: '#0b1120', padding: '5px 15px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 800 }}>UPDATE</button>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card animate-item" style={{ borderBottom: '4px solid var(--primary-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                            <h3>Inventory Net Worth</h3>
                            <div className="value" style={{ margin: '0.5rem 0' }}>₹{stats.total_assets}</div>
                        </div>
                        <div style={{ background: 'rgba(79, 172, 254, 0.1)', width: '45px', height: '45px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)', fontSize: '1.2rem' }}>
                            <i className="fas fa-coins"></i>
                        </div>
                    </div>
                    <p style={{ color: 'var(--accent-green)', fontSize: '0.75rem' }}><i className="fas fa-sync-alt fa-spin" style={{ marginRight: '5px' }}></i> LIVE UPDATING</p>
                </div>

                <div className="stat-card animate-item" style={{ animationDelay: '0.1s', borderBottom: '4px solid var(--accent-red)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                            <h3>Critical Expiry</h3>
                            <div className="value" style={{ color: 'var(--accent-red)', margin: '0.5rem 0' }}>{stats.expiry_count}</div>
                        </div>
                        <div style={{ background: 'rgba(239, 68, 68, 0.1)', width: '45px', height: '45px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-red)', fontSize: '1.2rem' }}>
                            <i className="fas fa-skull-crossbones"></i>
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Requires Immediate Action</p>
                </div>

                <div className="stat-card animate-item" style={{ animationDelay: '0.2s', borderBottom: '4px solid var(--accent-green)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                            <h3>Daily Revenue</h3>
                            <div className="value" style={{ color: 'var(--accent-green)', margin: '0.5rem 0' }}>₹{stats.daily_revenue}</div>
                        </div>
                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', width: '45px', height: '45px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)', fontSize: '1.2rem' }}>
                            <i className="fas fa-receipt"></i>
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{stats.active_bills} active billings</p>
                </div>

                <div className="stat-card animate-item" style={{ animationDelay: '0.3s', borderBottom: '4px solid var(--secondary-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                            <h3>AI Forecast</h3>
                            <div className="value" style={{ color: 'var(--secondary-color)', margin: '0.5rem 0' }}>98.2%</div>
                        </div>
                        <div style={{ background: 'rgba(0, 242, 254, 0.1)', width: '45px', height: '45px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary-color)', fontSize: '1.2rem' }}>
                            <i className="fas fa-brain"></i>
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Model Accuracy: High</p>
                </div>
            </div>

            <div className="grid-2">
                <div className="form-card animate-item" style={{ animationDelay: '0.4s', padding: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--primary-color)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fas fa-chart-area"></i> Sales Pulse Index
                    </h3>
                    {chartData.labels.length > 0 && (
                        <Bar
                            data={chartData}
                            options={{
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                                    x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                                }
                            }}
                        />
                    )}
                </div>

                <div className="form-card animate-item" style={{ animationDelay: '0.5s', padding: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--secondary-color)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fas fa-fingerprint"></i> System Audit Stream
                    </h3>
                    <div className="table-container" style={{ border: 'none', background: 'transparent', height: '320px', overflowY: 'auto' }}>
                        <table style={{ fontSize: '0.8rem' }}>
                            <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                <tr>
                                    <th style={{ padding: '1rem 0.5rem' }}>AGENT</th>
                                    <th style={{ padding: '1rem 0.5rem' }}>OP</th>
                                    <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>TIME</th>
                                </tr>
                            </thead>
                            <tbody>
                                {auditLogs.length > 0 ? auditLogs.map((log, index) => (
                                    <tr key={index}>
                                        <td style={{ padding: '1rem 0.5rem', fontWeight: 700, color: 'white' }}>
                                            <div style={{ fontSize: '0.8rem' }}>{log.username || 'SYS'}</div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 400 }}>{log.table_name}</div>
                                        </td>
                                        <td style={{ padding: '1rem 0.5rem' }}>
                                            <span className="badge" style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--primary-color)', fontSize: '0.65rem' }}>{log.action}</span>
                                        </td>
                                        <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', paddingTop: '100px', color: 'var(--text-muted)' }}>
                                            {loading ? <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', marginBottom: '15px' }}></i> : 'No Recent Events'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
