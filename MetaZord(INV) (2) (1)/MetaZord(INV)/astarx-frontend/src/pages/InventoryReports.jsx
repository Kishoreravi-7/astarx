import React from 'react';

const InventoryReports = () => {
    return (
        <div className="inventory-reports">
            <div className="form-card animate-item">
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Report Type</label>
                        <select
                            style={{ width: '250px', padding: '0.8rem', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'white' }}>
                            <option>Stock Summary</option>
                            <option>Expiry Report</option>
                            <option>Purchase History</option>
                            <option>Supplier Performance</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>Start Date</label>
                        <input type="date" style={{ padding: '0.7rem', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'white' }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>End Date</label>
                        <input type="date" style={{ padding: '0.7rem', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid var(--glass-border)', borderRadius: '10px', color: 'white' }} />
                    </div>
                    <button className="btn-login" style={{ marginTop: 0, width: '150px' }}>Generate</button>
                </div>

                <div className="table-container" style={{ background: 'none', border: 'none' }}>
                    <table style={{ border: '1px solid var(--glass-border)' }}>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Report Name</th>
                                <th>User</th>
                                <th>Format</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>2024-03-25</td>
                                <td>Monthly Stock Reconciliation</td>
                                <td>inventory_admin</td>
                                <td>PDF</td>
                                <td><button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer' }}><i className="fas fa-download"></i> Download</button></td>
                            </tr>
                            <tr>
                                <td>2024-03-20</td>
                                <td>Weekly Purchase Summary</td>
                                <td>inventory_admin</td>
                                <td>CSV</td>
                                <td><button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer' }}><i className="fas fa-download"></i> Download</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InventoryReports;
