import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import OrderForm from '../components/Orders/OrderForm';
import OrderTable from '../components/Orders/OrderTable';
import { Button } from '../components/UI';

export default function OrdersPage() {
  const { orders, loadOrders, ordersLoading } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => { loadOrders('all'); }, []);

  const handleEdit = (order) => { setEditData(order); setFormOpen(true); };
  const handleClose = () => { setFormOpen(false); setEditData(null); };

  return (
    <div className="orders-page fade-in">
      <div className="page-header">
        <div>
          <h2 className="section-heading">Customer Orders</h2>
          <p className="section-sub">{orders.length} total orders</p>
        </div>
        <Button
          variant="primary"
          onClick={() => setFormOpen(true)}
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          }
        >
          Create Order
        </Button>
      </div>

      <div className="table-card">
        <OrderTable
          orders={orders}
          loading={ordersLoading}
          onEdit={handleEdit}
          onDeleted={() => loadOrders('all')}
        />
      </div>

      <OrderForm
        open={formOpen}
        onClose={handleClose}
        onSaved={() => loadOrders('all')}
        editData={editData}
      />

      <style>{`
        .orders-page { display: flex; flex-direction: column; gap: 20px; }
        .page-header {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
        }
        .section-heading {
          font-family: var(--font-display); font-size: 1.25rem; font-weight: 700;
          margin-bottom: 4px;
        }
        .section-sub { color: var(--text-muted); font-size: 0.875rem; }
        .table-card {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius-lg); overflow: hidden;
        }
      `}</style>
    </div>
  );
}
