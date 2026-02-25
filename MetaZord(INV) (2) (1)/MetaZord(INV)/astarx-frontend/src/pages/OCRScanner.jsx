import React, { useState } from 'react';
import { ocrScan } from '../services/api';

const OCRScanner = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [results, setResults] = useState(null);

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const handleScan = async () => {
        if (!file) return;
        setScanning(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await ocrScan(formData);
            setResults(res.data);
            if (res.data.success) {
                sessionStorage.setItem('pending_prescriptions', JSON.stringify(res.data.medicines));
            }
        } catch (err) {
            alert("OCR Scanning failed.");
        } finally {
            setScanning(false);
        }
    };

    return (
        <div className="form-card animate-item" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: 'var(--primary-color)' }}>AI Vision Prescription Scanner</h2>
                <p style={{ color: 'var(--text-muted)' }}>Powered by PaddleOCR & Gemma AI</p>
            </div>

            <div style={{ border: '2px dashed var(--glass-border)', borderRadius: '20px', padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
                {!preview ? (
                    <>
                        <i className="fas fa-cloud-upload-alt" style={{ fontSize: '4rem', color: 'var(--secondary-color)', marginBottom: '1rem' }}></i>
                        <h3>Upload Prescription or Bill</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>PNG, JPG or PDF supported</p>
                        <input type="file" onChange={handleFileChange} style={{ display: 'none' }} id="fileInput" />
                        <label htmlFor="fileInput" className="btn-primary" style={{ padding: '0.8rem 2rem', cursor: 'pointer' }}>SELECT IMAGE</label>
                    </>
                ) : (
                    <div>
                        <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }} />
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                            <button onClick={() => { setFile(null); setPreview(null); setResults(null); }} className="btn-login" style={{ background: 'rgba(255,255,255,0.1)' }}>RESET</button>
                            <button onClick={handleScan} disabled={scanning} className="btn-primary">
                                {scanning ? <><i className="fas fa-spinner fa-spin"></i> SCANNING...</> : 'START AI SCAN'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {results && results.success && (
                <div className="animate-item" style={{ marginTop: '2rem' }}>
                    <div className="safety-module safety-pass active">
                        <div className="icon-box"><i className="fas fa-check-circle"></i></div>
                        <div className="safety-info">
                            <h4>{results.medicines.length} Medicines Identified</h4>
                            <p>Data has been formatted and is ready for billing.</p>
                        </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                        <button onClick={() => window.location.href = '/billing'} className="btn-primary" style={{ width: '100%' }}>PROCEED TO BILLING</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OCRScanner;
