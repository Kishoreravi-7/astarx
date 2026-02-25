import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

export const getProducts = () => api.get('/products');
export const getDashboardStats = () => api.get('/dashboard_stats');
export const getSalesChart = () => api.get('/sales_chart');
export const getAuditLogs = () => api.get('/audit_logs');
export const getSalesSummary = () => api.get('/sales_summary');
export const processSale = (data) => api.post('/process_sale', data);
export const ocrScan = (formData) => api.post('/ocr_scan', formData);
export const checkInteractions = (medicines) => api.post('/check_interactions', { medicines });
export const chatWithAI = (message) => api.post('/chat', { message });
export const getLocation = () => api.get('/get_location');
export const expiryAlerts = () => api.get('/expiry_alerts');

export default api;
