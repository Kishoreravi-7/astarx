import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AIIntelligenceHub = () => {
    const navigate = useNavigate();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisData, setAnalysisData] = useState(null);
    const [loaderStatus, setLoaderStatus] = useState('Initializing neural links...');
    const [loaderWidth, setLoaderWidth] = useState(0);
    const [ocrFile, setOcrFile] = useState(null);
    const [ocrPreview, setOcrPreview] = useState(null);
    const [isOcrScanning, setIsOcrScanning] = useState(false);
    const [ocrResults, setOcrResults] = useState(null);

    const statusSteps = [
        "Analyzing regional health data...",
        "Identifying monthly climate surges...",
        "Scanning local climate reports...",
        "Calculating EXTRA STOCK requirements...",
        "Finalizing strategic recommendations..."
    ];

    const handleRunAudit = async () => {
        setIsAnalyzing(true);
        setAnalysisData(null);
        setLoaderWidth(0);

        let step = 0;
        const interval = setInterval(() => {
            if (step < statusSteps.length) {
                setLoaderStatus(statusSteps[step]);
                setLoaderWidth(((step + 1) / statusSteps.length * 100));
                step++;
            }
        }, 800);

        try {
            const response = await axios.get('http://localhost:5000/api/ai_analytics');
            setTimeout(() => {
                clearInterval(interval);
                setIsAnalyzing(false);
                setAnalysisData(response.data);
            }, 4000);
        } catch (error) {
            clearInterval(interval);
            setIsAnalyzing(false);
            alert("Analysis failed. Check your connection.");
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setOcrFile(file);
        const reader = new FileReader();
        reader.onload = (re) => {
            setOcrPreview(re.target.result);
            performOcrScan(file);
        };
        reader.readAsDataURL(file);
    };

    const performOcrScan = async (file) => {
        setIsOcrScanning(true);
        setOcrResults(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const resp = await axios.post('http://localhost:5000/api/ocr_scan', formData);
            // Minimal simulated processing time for UX
            await new Promise(r => setTimeout(r, 1500));

            if (resp.data.medicines && resp.data.medicines.length > 0) {
                setOcrResults(resp.data.medicines);
            } else {
                alert("No medicines linked to inventory. Ensure image is clear.");
                resetOcr();
            }
        } catch (err) {
            console.error(err);
            alert("OCR Engine Error. Check server logs.");
            resetOcr();
        } finally {
            setIsOcrScanning(false);
        }
    };

    const resetOcr = () => {
        setOcrFile(null);
        setOcrPreview(null);
        setOcrResults(null);
        setIsOcrScanning(false);
    };

    const confirmAndBill = () => {
        sessionStorage.setItem('pending_prescriptions', JSON.stringify(ocrResults));
        navigate('/billing');
    };

    return (
        <div className="ai-intelligence-hub">
            {isAnalyzing && (
                <div className="ai-loader-overlay active">
                    <div className="scanner-container">
                        <div className="scanner-circle"></div>
                        <div className="robot-icon-pulse"><i className="fas fa-brain"></i></div>
                    </div>
                    <div className="scanning-text">CONSULTING NEURAL NETWORK...</div>
                    <div className="loading-bar-container">
                        <div className="loading-bar-fill" style={{ width: `${loaderWidth}%` }}></div>
                    </div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{loaderStatus}</p>
                </div>
            )}

            <div className="animate-item intelligence-hero">
                <div className="hero-icon-container">
                    <i className="fas fa-microchip"></i>
                    <div className="pulse-ring"></div>
                </div>
                <div style={{ flexGrow: 1 }}>
                    <h2 className="hero-title">ASTAR-X Intelligence Hub</h2>
                    <p className="hero-subtitle">Real-time health auditing and AI-powered prescription analysis engine.</p>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                        <button onClick={handleRunAudit} className="btn-premium">
                            <i className="fas fa-bolt"></i> RUN STRATEGIC AUDIT
                        </button>
                        <div className="status-badge">
                            <span className="status-dot"></span> AI ONLINE
                        </div>
                    </div>
                </div>
            </div>

            {analysisData && (
                <div id="aiAdvice" style={{ marginBottom: '2rem' }}>
                    <div className="form-card animate-item" style={{ borderLeft: '6px solid var(--secondary-color)', background: 'rgba(0, 242, 254, 0.05)', padding: '2.5rem' }}>
                        <h3 style={{ color: 'var(--secondary-color)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fas fa-microscope"></i> Diagnostic Audit for {analysisData.month}
                        </h3>
                        <div style={{ whiteSpace: 'pre-wrap', fontSize: '1.05rem', lineHeight: '1.8', color: '#f1f5f9', fontWeight: 400 }}>{analysisData.analysis}</div>
                    </div>
                </div>
            )}

            <div className="grid-2">
                <div className="form-card animate-item premium-border" style={{ animationDelay: '0.2s' }}>
                    <div className="card-header-ai">
                        <i className="fas fa-chart-line"></i>
                        <h3>Regional Health Trends</h3>
                    </div>
                    <div id="newsContainer" style={{ marginTop: '1.5rem' }}>
                        {analysisData ? (
                            <div style={{ background: 'rgba(15, 23, 42, 0.6)', borderLeft: '4px solid var(--accent-green)', padding: '1.5rem', borderRadius: '0 12px 12px 0' }}>
                                <h4 style={{ fontSize: '1rem', color: 'white', marginBottom: '0.8rem' }}>Live Health Outlook</h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>{analysisData.news}</p>
                            </div>
                        ) : (
                            <div className="loading-news-placeholder">
                                <p>Strategic audit pending...</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="form-card animate-item scanner-vibe" style={{ animationDelay: '0.35s' }}>
                    <div className="card-header-ai" style={{ color: '#ff9f43' }}>
                        <i className="fas fa-eye"></i>
                        <h3>Prescription Vision Engine</h3>
                    </div>

                    <div style={{ marginTop: '1rem', position: 'relative' }}>
                        {!ocrPreview ? (
                            <div className="drop-zone">
                                <div className="drop-zone-content">
                                    <i className="fas fa-prescription-bottle-alt"></i>
                                    <p>Drop Doctor's Scan Here</p>
                                    <small>Supports PNG, JPG (Max 5MB)</small>
                                    <input type="file" id="ocrInput" style={{ display: 'none' }} accept="image/*" onChange={handleFileChange} />
                                    <button onClick={() => document.getElementById('ocrInput').click()} className="btn-scan">CHOOSE FILE</button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ position: 'relative' }}>
                                <div className="preview-container">
                                    <img src={ocrPreview} alt="Scan Preview" style={{ width: '100%', height: 'auto', display: 'block', opacity: isOcrScanning ? 0.6 : 1 }} />
                                    {isOcrScanning && <div className="scan-laser" style={{ display: 'block' }}></div>}
                                </div>
                                {isOcrScanning && (
                                    <div className="scanning-badge">
                                        <i className="fas fa-spinner fa-spin"></i> ANALYZING HANDWRITING...
                                    </div>
                                )}

                                {ocrResults && (
                                    <div className="report-card animate-item" style={{ marginTop: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                            <span style={{ color: '#ff9f43', fontWeight: 800, fontSize: '0.9rem' }}>
                                                <i className="fas fa-clipboard-check"></i> DIGITAL EXTRACTION REPORT
                                            </span>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{new Date().toLocaleTimeString()}</span>
                                        </div>
                                        <table className="report-table" style={{ width: '100%' }}>
                                            <thead>
                                                <tr>
                                                    <th>Medicine Name</th>
                                                    <th>Dose</th>
                                                    <th style={{ textAlign: 'right' }}>Dur.</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {ocrResults.map((m, i) => (
                                                    <tr key={i}>
                                                        <td>
                                                            <div style={{ fontWeight: 700, color: 'white' }}>{m.product_name}</div>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.frequency}</div>
                                                        </td>
                                                        <td>{m.dosage}</td>
                                                        <td style={{ textAlign: 'right', color: 'var(--secondary-color)', fontWeight: 700 }}>{m.days}d</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <button onClick={confirmAndBill} className="btn-premium" style={{ width: '100%', marginTop: '1.5rem', background: 'var(--accent-green)' }}>
                                            <i className="fas fa-check-circle"></i> CONFIRM & BILL
                                        </button>
                                        <button onClick={resetOcr} style={{ width: '100%', marginTop: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none', fontSize: '0.8rem' }}>
                                            RESCAN IMAGE
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIIntelligenceHub;
