import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Orders
export const getOrders = (dateFilter = 'all') =>
  api.get(`/orders?dateFilter=${dateFilter}`);

export const createOrder = (data) => api.post('/orders', data);
export const updateOrder = (id, data) => api.put(`/orders/${id}`, data);
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Dashboard
export const getDashboard = () => api.get('/dashboard');
export const saveDashboard = (data) => api.post('/dashboard', data);

// Chart data
export const getChartData = (xAxis, yAxis, dateFilter = 'all') =>
  api.get(`/orders/chart-data?xAxis=${xAxis}&yAxis=${yAxis}&dateFilter=${dateFilter}`);

export const getPieData = (field, dateFilter = 'all') =>
  api.get(`/orders/pie-data?field=${field}&dateFilter=${dateFilter}`);

export const getAggregatedData = (field, aggregation, dateFilter = 'all') =>
  api.get(`/orders/aggregated?field=${field}&aggregation=${aggregation}&dateFilter=${dateFilter}`);

export default api;
