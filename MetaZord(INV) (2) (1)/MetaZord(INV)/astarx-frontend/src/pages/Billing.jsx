import React, { useState, useEffect } from 'react';
import { getProducts, processSale, checkInteractions } from '../services/api';

const Billing = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState('');
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [safetyStatus, setSafetyStatus] = useState({ status: 'hidden', message: '' });

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        if (products.length > 0) {
            const pending = sessionStorage.getItem('pending_prescriptions');
            if (pending) {
                try {
                    const meds = JSON.parse(pending);
                    if (Array.isArray(meds)) {
                        setCart(meds.map(m => ({
                            id: m.id,
                            product_name: m.product_name,
                            selling_price: m.selling_price,
                            gst_rate: m.gst_rate,
                            current_stock: m.current_stock,
                            qty: m.qty || 1
                        })));
                    }
                    sessionStorage.removeItem('pending_prescriptions');
                } catch (e) {
                    console.error("Error parsing pending prescriptions", e);
                }
            }
        }
    }, [products]);

    const loadProducts = async () => {
        try {
            const res = await getProducts();
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (search.length > 0) {
            const filtered = products.filter(p =>
                p.product_name.toLowerCase().includes(search.toLowerCase()) ||
                p.product_code.toLowerCase().includes(search.toLowerCase())
            );
            setSearchResults(filtered.slice(0, 5));
        } else {
            setSearchResults([]);
        }
    }, [search, products]);

    useEffect(() => {
        if (cart.length >= 2) {
            runSafetyCheck();
        } else {
            setSafetyStatus({ status: 'hidden', message: '' });
        }
    }, [cart]);

    const runSafetyCheck = async () => {
        setSafetyStatus({ status: 'checking', message: 'Analyzing drug combinations...' });
        try {
            const res = await checkInteractions(cart.map(c => c.product_name));
            if (res.data.status === 'warning') {
                setSafetyStatus({ status: 'warning', message: res.data.message });
            } else {
                setSafetyStatus({ status: 'pass', message: 'The current medicine combination has no known serious interactions.' });
            }
        } catch (err) {
            setSafetyStatus({ status: 'offline', message: 'Unable to reach AI safety server.' });
        }
    };

    const addToCart = (product) => {
        if (product.current_stock <= 0) return alert("Out of stock!");
        const existing = cart.find(c => c.id === product.id);
        if (existing) {
            if (existing.qty < product.current_stock) {
                setCart(cart.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c));
            } else {
                alert("Cannot exceed available stock!");
            }
        } else {
            setCart([...cart, { ...product, qty: 1 }]);
        }
        setSearch('');
    };

    const updateQty = (id, qty) => {
        const product = products.find(p => p.id === id);
        const newQty = parseInt(qty) || 1;
        if (product && newQty > product.current_stock) {
            alert("Cannot exceed available stock!");
            return;
        }
        setCart(cart.map(c => c.id === id ? { ...c, qty: newQty } : c));
    };

    const remove = (id) => {
        setCart(cart.filter(c => c.id !== id));
    };

    const calculateTotals = () => {
        let taxable = 0;
        let gst = 0;
        let total = 0;
        cart.forEach(item => {
            const lineTotal = item.qty * item.selling_price;
            const lineBase = lineTotal / (1 + (item.gst_rate / 100));
            taxable += lineBase;
            gst += (lineTotal - lineBase);
            total += lineTotal;
        });
        return { taxable, gst, total };
    };

    const { taxable, gst, total } = calculateTotals();

    const handleFinalSubmit = async () => {
        if (cart.length === 0) return alert("Cart is empty!");
        try {
            const res = await processSale({
                customer_name: customerName || "Walk-in Customer",
                items: cart.map(c => ({ product_id: c.id, quantity: c.qty }))
            });
            if (res.data.status === 'success') {
                alert(`Sale Complete! Bill No: ${res.data.bill_no}`);
                setCart([]);
                loadProducts();
            }
        } catch (err) {
            alert("Error processing sale.");
        }
    };

    return (
        <div className="grid-2">
            <div className="form-card animate-item">
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)' }}>
                        <i className="fas fa-user-circle"></i> Patient Details
                    </h3>
                    <div className="grid-2" style={{ marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label>Billing Date</label>
                            <input type="text" value={new Date().toLocaleDateString()} readOnly style={{ opacity: 0.7 }} />
                        </div>
                        <div className="form-group">
                            <label>Patient Name</label>
                            <input type="text" placeholder="Enter name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                        </div>
                    </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '2rem 0' }} />

                <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--secondary-color)' }}>
                        <i className="fas fa-barcode"></i> Manual Item Search
                    </h3>
                    <div className="form-group" style={{ marginTop: '1.5rem', position: 'relative' }}>
                        <input type="text" placeholder="Search by name or code..." value={search} onChange={e => setSearch(e.target.value)} />
                        {searchResults.length > 0 && (
                            <div id="searchResults" style={{ display: 'block' }}>
                                {searchResults.map(p => (
                                    <div key={p.id} onClick={() => addToCart(p)} style={{ padding: '12px 20px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'white', fontWeight: 600 }}>{p.product_name}</span>
                                            <span style={{ color: 'var(--secondary-color)' }}>₹{p.selling_price}</span>
                                        </div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Code: {p.product_code} | Stock: {p.current_stock}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="form-card animate-item" style={{ animationDelay: '0.2s', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '2rem' }}>
                    <div>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-green)' }}>
                            <i className="fas fa-shopping-cart"></i> Order Summary
                        </h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '5px' }}>Review items and verify safety</p>
                    </div>
                    <div className="badge badge-good" style={{ fontSize: '0.65rem' }}>{cart.length} Items</div>
                </div>

                {safetyStatus.status !== 'hidden' && (
                    <div id="safetyGuard" style={{ marginBottom: '2rem' }}>
                        <div className={`safety-module safety-${safetyStatus.status === 'pass' ? 'pass' : safetyStatus.status === 'warning' ? 'warn' : 'checking'} active`}>
                            <div className="icon-box">
                                {safetyStatus.status === 'checking' ? <i className="fas fa-robot fa-spin"></i> :
                                    safetyStatus.status === 'warning' ? <i className="fas fa-exclamation-triangle"></i> :
                                        <i className="fas fa-shield-alt"></i>}
                            </div>
                            <div className="safety-info">
                                <h4>{safetyStatus.status === 'checking' ? 'AI SAFETY SCANNER' : safetyStatus.status === 'warning' ? 'DRUG INTERACTION DETECTED' : 'CLINICAL SAFETY VERIFIED'}</h4>
                                <p>{safetyStatus.message}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="table-container" style={{ flexGrow: 1, minHeight: '250px' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th style={{ textAlign: 'center' }}>Qty</th>
                                <th style={{ textAlign: 'right' }}>Total</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {cart.map((item, index) => (
                                <tr key={item.id} className="animate-item" style={{ animationDelay: `${index * 0.1}s` }}>
                                    <td style={{ padding: '1.2rem' }}>
                                        <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem' }}>{item.product_name}</div>
                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                                            Unit: ₹{item.selling_price} • GST: {item.gst_rate}%
                                        </div>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <input type="number" value={item.qty} min="1" max={item.current_stock}
                                            onChange={e => updateQty(item.id, e.target.value)}
                                            style={{ width: '55px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white', borderRadius: '10px', padding: '6px', textAlign: 'center', fontWeight: 600 }} />
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <span style={{ fontWeight: 800, color: 'var(--primary-color)', fontSize: '1rem' }}>₹{(item.qty * item.selling_price).toFixed(2)}</span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button onClick={() => remove(item.id)} className="action-btn" style={{ color: 'var(--accent-red)', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', width: '32px', height: '32px' }}>
                                            <i className="fas fa-trash-alt" style={{ fontSize: '0.8rem' }}></i>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: '20px', padding: '1.5rem', marginTop: '2rem', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Taxable Amount</span>
                        <span style={{ color: 'white', fontWeight: 600 }}>₹{taxable.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>GST Total</span>
                        <span style={{ color: 'white', fontWeight: 600 }}>₹{gst.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                        <div>
                            <span style={{ color: 'white', fontWeight: 800, fontSize: '0.9rem', letterSpacing: '1px' }}>TOTAL PAYABLE</span>
                            <p style={{ fontSize: '0.65rem', color: 'var(--accent-green)', marginTop: '2px' }}>Inclusive of all taxes</p>
                        </div>
                        <span style={{ fontSize: '2.2rem', fontWeight: 950, color: 'var(--secondary-color)', letterSpacing: '-1px' }}>₹{total.toFixed(2)}</span>
                    </div>
                </div>

                <button onClick={handleFinalSubmit} className="btn-primary" style={{ width: '100%', marginTop: '1.5rem', height: '60px', fontSize: '1.1rem', borderRadius: '18px' }}>
                    <i className="fas fa-receipt"></i> CONFIRM & GENERATE BILL
                </button>
            </div>
        </div>
    );
};

export default Billing;
