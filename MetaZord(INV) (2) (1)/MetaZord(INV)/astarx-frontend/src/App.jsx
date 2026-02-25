import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Billing from './pages/Billing';
import OCRScanner from './pages/OCRScanner';
import LiveStock from './pages/LiveStock';
import AddInvoice from './pages/AddInvoice';
import AIIntelligenceHub from './pages/AIIntelligenceHub';
import SalesRecords from './pages/SalesRecords';

function App() {
    return (
        <BrowserRouter>
            <DashboardLayout>
                <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/billing" element={<Billing />} />
                    <Route path="/ocr-scanner" element={<OCRScanner />} />
                    <Route path="/inventory/invoice" element={<AddInvoice />} />
                    <Route path="/inventory/stock" element={<LiveStock />} />
                    <Route path="/inventory/ai_report" element={<AIIntelligenceHub />} />
                    <Route path="/sales/reports" element={<SalesRecords />} />
                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </DashboardLayout>
        </BrowserRouter>
    );
}

export default App;
