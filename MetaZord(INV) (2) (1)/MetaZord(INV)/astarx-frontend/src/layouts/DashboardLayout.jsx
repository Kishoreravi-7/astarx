import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getLocation } from '../services/api';
import Chatbot from '../components/Chatbot';

const SidebarLink = ({ to, icon, label, active }) => (
    <li>
        <Link to={to} className={active ? 'active' : ''}>
            <i className={`fas ${icon}`}></i> {label}
        </Link>
    </li>
);

const DashboardLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [city, setCity] = useState('Detecting location...');
    const [dateStr, setDateStr] = useState('');

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            setDateStr(now.toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            }).toUpperCase());
        }, 1000);

        fetchLocation();
        return () => clearInterval(timer);
    }, []);

    const fetchLocation = async () => {
        try {
            const res = await getLocation();
            setCity(res.data.city || "Remote Station");
        } catch (e) {
            setCity("Remote Station");
        }
    };

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/dashboard') return 'Global System Dashboard';
        if (path === '/billing') return 'Medical Billing (GST Ready)';
        if (path === '/ocr-scanner') return 'AI Vision Prescription Scanner';
        if (path === '/inventory/invoice') return 'Add Purchase Invoice';
        if (path === '/inventory/stock') return 'Live Inventory Control';
        if (path === '/inventory/ai_report') return 'AI Strategic Intelligence';
        if (path === '/sales/reports') return 'Sales & Transaction Archive';
        return 'ASTAR-X Health System';
    };

    return (
        <div className="dashboard-layout">
            <div className="bg-gradient"></div>
            <div className="blob"></div>

            <aside className="sidebar">
                <div className="sidebar-header" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
                    <div className="logo-icon"><i className="fas fa-plus-square"></i></div>
                    <div className="logo-text">
                        <span style={{ letterSpacing: '2px' }}>ASTAR-X</span>
                        <small style={{ display: 'block', fontSize: '0.6rem', opacity: 0.6, fontWeight: 400 }}>HEALTH CENTER</small>
                    </div>
                </div>

                <ul className="sidebar-menu">
                    <SidebarLink to="/dashboard" icon="fa-th-large" label="Dashboard" active={location.pathname === '/dashboard'} />

                    <li className="menu-label">INVENTORY TOOLS</li>
                    <SidebarLink to="/inventory/invoice" icon="fa-file-invoice" label="Add Invoice" active={location.pathname === '/inventory/invoice'} />
                    <SidebarLink to="/inventory/stock" icon="fa-boxes" label="Live Stock" active={location.pathname === '/inventory/stock'} />
                    <SidebarLink to="/inventory/ai_report" icon="fa-robot" label="AI Intelligence Hub" active={location.pathname === '/inventory/ai_report'} />

                    <li className="menu-label">SALES TOOLS</li>
                    <SidebarLink to="/billing" icon="fa-cash-register" label="Medical Billing" active={location.pathname === '/billing'} />
                    <SidebarLink to="/ocr-scanner" icon="fa-camera" label="AI OCR Scanner" active={location.pathname === '/ocr-scanner'} />
                    <SidebarLink to="/sales/reports" icon="fa-history" label="Sales Records" active={location.pathname === '/sales/reports'} />
                </ul>

                <div className="sidebar-footer">
                    <button onClick={() => window.location.href = '/logout'} style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', color: '#ef4444', fontWeight: 700, padding: '10px 0' }}>
                        <i className="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <div className="top-bar">
                    <div className="page-info">
                        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
                            {getPageTitle()}
                        </h1>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{dateStr}</p>
                    </div>

                    <div className="top-bar-actions">
                        <div className="location-chip">
                            <i className="fas fa-map-marker-alt"></i>
                            <span>{city}</span>
                        </div>
                        <div className="user-profile">
                            <div className="avatar">A</div>
                            <span style={{ fontWeight: 600 }}>Admin User</span>
                        </div>
                    </div>
                </div>

                <div className="content-body">
                    {children}
                </div>
            </main>

            <Chatbot />
        </div>
    );
};

export default DashboardLayout;
