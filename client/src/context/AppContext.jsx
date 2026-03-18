import React, { createContext, useContext, useState, useCallback } from 'react';
import { getOrders as fetchOrders, getDashboard as fetchDashboard } from '../utils/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [dateFilter, setDateFilter] = useState('all');
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const loadOrders = useCallback(async (filter = dateFilter) => {
    setOrdersLoading(true);
    try {
      const res = await fetchOrders(filter);
      setOrders(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setOrdersLoading(false);
    }
  }, [dateFilter]);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const res = await fetchDashboard();
      setDashboard(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  return (
    <AppContext.Provider value={{
      orders, setOrders, loadOrders, ordersLoading,
      dashboard, setDashboard, loadDashboard, dashboardLoading,
      dateFilter, setDateFilter
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
