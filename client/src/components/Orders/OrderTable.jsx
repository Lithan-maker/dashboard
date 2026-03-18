import React, { useState } from 'react';
import { Badge, Button, ConfirmDialog, showToast } from '../UI';
import { deleteOrder } from '../../utils/api';

const STATUS_VARIANT = { Pending: 'warning', 'In progress': 'info', Completed: 'success' };

export default function OrderTable({ orders, onEdit, onDeleted, loading }) {
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteOrder(confirmId);
      showToast('Order deleted');
      onDeleted();
    } catch {
      showToast('Error deleting order', 'error');
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}>
      <span className="spinner" style={{ width:32, height:32 }} />
    </div>
  );

  if (!orders.length) return (
    <div className="table-empty">
      <div className="empty-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
        </svg>
      </div>
      <p>No orders yet. Click <strong>Create Order</strong> to get started.</p>
    </div>
  );

  return (
    <>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Total</th>
              <th>Status</th>
              <th>Created By</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id} className="table-row">
                <td><span className="order-id">{order.orderId}</span></td>
                <td><span className="customer-name">{order.firstName} {order.lastName}</span></td>
                <td><span className="text-muted">{order.email}</span></td>
                <td><span className="product-name">{order.product}</span></td>
                <td>{order.quantity}</td>
                <td>${Number(order.unitPrice).toFixed(2)}</td>
                <td><strong>${Number(order.totalAmount).toFixed(2)}</strong></td>
                <td><Badge label={order.status} variant={STATUS_VARIANT[order.status]} /></td>
                <td><span className="text-muted">{order.createdBy}</span></td>
                <td><span className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</span></td>
                <td>
                  <div className="row-actions">
                    <button className="action-btn edit" onClick={() => onEdit(order)} title="Edit">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button className="action-btn delete" onClick={() => setConfirmId(order._id)} title="Delete">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                        <path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Delete Order"
        message="Are you sure you want to delete this order? This action cannot be undone."
      />

      <style>{`
        .table-wrapper { overflow-x: auto; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
        .data-table th {
          padding: 10px 14px; text-align: left;
          color: var(--text-muted); font-size: 0.75rem; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.05em;
          border-bottom: 1px solid var(--border);
          white-space: nowrap;
        }
        .data-table td {
          padding: 12px 14px; border-bottom: 1px solid var(--border-subtle);
          color: var(--text-secondary); vertical-align: middle;
          white-space: nowrap;
        }
        .table-row:hover td { background: var(--bg-elevated); }
        .order-id { font-family: monospace; font-size: 0.8rem; color: var(--accent); }
        .customer-name { color: var(--text-primary); font-weight: 500; }
        .product-name { color: var(--text-primary); }
        .text-muted { color: var(--text-muted); font-size: 0.8125rem; }
        .row-actions { display: flex; gap: 4px; }
        .action-btn {
          width: 28px; height: 28px; border-radius: var(--radius-sm);
          border: 1px solid var(--border); background: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all var(--transition); color: var(--text-muted);
        }
        .action-btn.edit:hover { background: var(--accent-light); border-color: var(--accent); color: var(--accent); }
        .action-btn.delete:hover { background: var(--danger-light); border-color: var(--danger); color: var(--danger); }
        .table-empty {
          display: flex; flex-direction: column; align-items: center;
          gap: 12px; padding: 60px; color: var(--text-muted);
          text-align: center;
        }
        .table-empty .empty-icon {
          width: 56px; height: 56px; background: var(--bg-elevated);
          border: 1px solid var(--border); border-radius: var(--radius-lg);
          display: flex; align-items: center; justify-content: center;
        }
      `}</style>
    </>
  );
}
