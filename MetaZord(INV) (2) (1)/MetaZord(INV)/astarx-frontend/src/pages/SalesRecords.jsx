import React, { useState, useEffect } from 'react';
import { getSalesSummary } from '../services/api';

const SalesRecords = () => {
    const [sales, setSales] = useState([]);
    const [stats, setStats] = useState({ revenue: '0.00', count: 0 });

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        try {
            const res = await getSalesSummary();
            setSales(res.data.recent_sales);
            // In a real app, these stats would come from a dedicated endpoint
            const totalRevenue = res.data.recent_sales.reduce((acc, sale) => acc + sale.total_amount, 0);
            setStats({
                revenue: totalRevenue.toLocaleString(),
                count: res.data.recent_sales.length
            });
        } catch (error) {
            console.error("Error fetching sales records:", error);
        }
    };

    return (
        <div className="reports-content">
            <div className="stats-grid">
                <div className="stat-card animate-item" style={{ borderLeft: '4px solid var(--accent-green)' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Month-to-Date Revenue</h3>
                    <div className="value" style={{ color: 'var(--accent-green)', margin: '0.5rem 0' }}>₹{stats.revenue}</div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}><i className="fas fa-arrow-up"></i> 12% vs last month</p>
                </div>
                <div className="stat-card animate-item" style={{ animationDelay: '0.1s', borderLeft: '4px solid var(--primary-color)' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Invoices Processed</h3>
                    <div className="value" style={{ margin: '0.5rem 0' }}>{stats.count}</div>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Avg. ₹{(parseFloat(stats.revenue.replace(/,/g, '')) / (stats.count || 1)).toFixed(2)} per bill</p>
                </div>
            </div>

            <div className="form-card animate-item" style={{ marginTop: '2rem', padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <h3 style={{ color: 'var(--text-light)', fontWeight: 700, letterSpacing: '-0.5px' }}>
                        <i className="fas fa-history" style={{ marginRight: '10px', color: 'var(--secondary-color)' }}></i> Transaction
                        Archive
                    </h3>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <input type="date"
                            style={{ background: 'rgba(15, 23, 42, 0.4)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'white', padding: '0.5rem 1rem', fontSize: '0.85rem' }} />
                        <button className="btn-login"
                            style={{ marginTop: '0', width: 'auto', padding: '0 1.5rem', background: 'var(--primary-color)' }}>FILTER
                            LOGS</button>
                    </div>
                </div>

                <div className="table-container" style={{ background: 'transparent', border: 'none' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>BILL ID</th>
                                <th>TIMESTAMP</th>
                                <th>CUSTOMER</th>
                                <th style={{ textAlign: 'center' }}>STATUS</th>
                                <th style={{ textAlign: 'right' }}>AMOUNT</th>
                                <th style={{ textAlign: 'center' }}>ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map((sale, index) => (
                                <tr key={sale.id}>
                                    <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{sale.bill_no}</td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(sale.created_at).toLocaleString()}</td>
                                    <td style={{ fontWeight: 600 }}>{sale.customer_name}</td>
                                    <td style={{ textAlign: 'center' }}><span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)' }}>Paid</span></td>
                                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{sale.total_amount.toFixed(2)}</td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button
                                            style={{ background: 'none', border: 'none', color: 'var(--secondary-color)', cursor: 'pointer', fontSize: '0.9rem' }}><i
                                                className="fas fa-file-invoice"></i> VIEW</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SalesRecords;
