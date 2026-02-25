import React, { useState, useEffect } from 'react';
import { getProducts, processSale } from '../services/api';
import axios from 'axios';

const AddInvoice = () => {
    const [invoiceInfo, setInvoiceInfo] = useState({
        invoice_no: '',
        vendor_name: '',
        invoice_date: new Date().toISOString().split('T')[0]
    });
    const [products, setProducts] = useState([]);
    const [items, setItems] = useState([{
        product_id: '',
        quantity: 1,
        batch_no: '',
        expiry_date: '',
        unit_cost: 0,
        total: 0
    }]);
    const [grandTotal, setGrandTotal] = useState(0);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await getProducts();
            setProducts(res.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        }
    };

    useEffect(() => {
        const total = items.reduce((sum, item) => sum + (item.quantity * item.unit_cost), 0);
        setGrandTotal(total);
    }, [items]);

    const handleAddRow = () => {
        setItems([...items, {
            product_id: '',
            quantity: 1,
            batch_no: '',
            expiry_date: '',
            unit_cost: 0,
            total: 0
        }]);
    };

    const handleRemoveRow = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        if (field === 'quantity' || field === 'unit_cost') {
            newItems[index].total = newItems[index].quantity * newItems[index].unit_cost;
        }
        setItems(newItems);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        let successCount = 0;

        try {
            for (let item of items) {
                if (!item.product_id) continue;

                const resp = await axios.post('http://localhost:5000/api/add_stock', {
                    product_id: item.product_id,
                    quantity: item.quantity,
                    batch_no: item.batch_no,
                    expiry_date: item.expiry_date
                });
                if (resp.status === 200) successCount++;
            }

            if (successCount > 0) {
                alert(`Stock Updated Successfully! (${successCount} items)`);
                setItems([{
                    product_id: '',
                    quantity: 1,
                    batch_no: '',
                    expiry_date: '',
                    unit_cost: 0,
                    total: 0
                }]);
                setInvoiceInfo({
                    invoice_no: '',
                    vendor_name: '',
                    invoice_date: new Date().toISOString().split('T')[0]
                });
            } else {
                alert("Please select at least one medicine.");
            }
        } catch (error) {
            console.error("Error saving invoice:", error);
            alert("Failed to save invoice.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="add-invoice-content">
            <div className="form-card animate-item">
                <form onSubmit={handleSubmit}>
                    <div className="grid-3">
                        <div className="form-group">
                            <label>Invoice Number</label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. INV-2024-001"
                                value={invoiceInfo.invoice_no}
                                onChange={(e) => setInvoiceInfo({ ...invoiceInfo, invoice_no: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Vendor Name</label>
                            <input
                                type="text"
                                required
                                placeholder="Supplier Name"
                                value={invoiceInfo.vendor_name}
                                onChange={(e) => setInvoiceInfo({ ...invoiceInfo, vendor_name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Date</label>
                            <input
                                type="date"
                                required
                                value={invoiceInfo.invoice_date}
                                onChange={(e) => setInvoiceInfo({ ...invoiceInfo, invoice_date: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="table-container" style={{ marginTop: '2rem' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th style={{ width: '30%' }}>Product / Item</th>
                                    <th style={{ width: '10%' }}>Qty</th>
                                    <th style={{ width: '15%' }}>Batch No</th>
                                    <th style={{ width: '15%' }}>Expiry Date</th>
                                    <th style={{ width: '15%' }}>Unit Cost</th>
                                    <th style={{ width: '10%' }}>Total</th>
                                    <th style={{ width: '5%' }}></th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={index}>
                                        <td>
                                            <select
                                                className="product-select"
                                                style={{ width: '100%', height: '35px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '5px', color: 'white', padding: '0 10px' }}
                                                value={item.product_id}
                                                onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                                            >
                                                <option value="">Select Medicine</option>
                                                {products.map(p => <option key={p.id} value={p.id}>{p.product_name}</option>)}
                                            </select>
                                        </td>
                                        <td><input type="number" value={item.quantity} min="1" style={{ width: '100%', height: '35px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '5px', color: 'white', padding: '0 10px' }} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)} /></td>
                                        <td><input type="text" placeholder="BATCH-001" style={{ width: '100%', height: '35px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '5px', color: 'white', padding: '0 10px' }} value={item.batch_no} onChange={(e) => handleItemChange(index, 'batch_no', e.target.value)} /></td>
                                        <td><input type="date" style={{ width: '100%', height: '35px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '5px', color: 'white', padding: '0 10px' }} value={item.expiry_date} onChange={(e) => handleItemChange(index, 'expiry_date', e.target.value)} /></td>
                                        <td><input type="number" value={item.unit_cost} step="0.01" style={{ width: '100%', height: '35px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '5px', color: 'white', padding: '0 10px' }} onChange={(e) => handleItemChange(index, 'unit_cost', parseFloat(e.target.value) || 0)} /></td>
                                        <td><span className="row-total">₹{(item.quantity * item.unit_cost).toFixed(2)}</span></td>
                                        <td><button type="button" onClick={() => handleRemoveRow(index)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}><i className="fas fa-trash"></i></button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button type="button" onClick={handleAddRow} style={{ background: 'rgba(79, 172, 254, 0.1)', border: '1px dashed var(--primary-color)', color: 'var(--primary-color)', padding: '0.5rem 1.5rem', borderRadius: '10px', cursor: 'pointer' }}>
                            <i className="fas fa-plus"></i> Add Medicine
                        </button>
                        <div style={{ textAlign: 'right' }}>
                            <h3 style={{ color: 'var(--text-muted)' }}>Grand Total: <span style={{ color: 'var(--text-light)', fontSize: '1.5rem' }}>₹{grandTotal.toFixed(2)}</span></h3>
                        </div>
                    </div>

                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn-login" style={{ width: '250px', fontWeight: 'bold', letterSpacing: '1px' }} disabled={isSaving}>
                            <i className={`fas ${isSaving ? 'fa-spinner fa-spin' : 'fa-save'}`} style={{ marginRight: '10px' }}></i> {isSaving ? 'COMMITTING...' : 'COMMIT TO INVENTORY'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddInvoice;
