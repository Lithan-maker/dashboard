import React, { useState, useMemo } from 'react';
import './TableWidget.css';

const COLUMN_MAP = {
  customerId: { label: 'Customer ID', key: '_id' },
  customerName: { label: 'Customer Name', key: null, render: (r) => `${r.firstName} ${r.lastName}` },
  email: { label: 'Email', key: 'email' },
  phone: { label: 'Phone', key: 'phone' },
  address: { label: 'Address', key: null, render: (r) => `${r.streetAddress}, ${r.city}` },
  orderId: { label: 'Order ID', key: 'orderId' },
  orderDate: { label: 'Order Date', key: 'createdAt', render: (r) => new Date(r.createdAt).toLocaleDateString() },
  product: { label: 'Product', key: 'product' },
  quantity: { label: 'Qty', key: 'quantity' },
  unitPrice: { label: 'Unit Price', key: 'unitPrice', render: (r) => `$${Number(r.unitPrice).toFixed(2)}` },
  totalAmount: { label: 'Total', key: 'totalAmount', render: (r) => `$${Number(r.totalAmount).toFixed(2)}` },
  status: { label: 'Status', key: 'status' },
  createdBy: { label: 'Created By', key: 'createdBy' }
};

const STATUS_COLOR = { 'Pending': '#f5a623', 'In progress': '#60b0ff', 'Completed': '#34c47c' };

export default function TableWidget({ data = [], config = {} }) {
  const {
    columns = ['customerName', 'product', 'totalAmount', 'status'],
    sortBy = '',
    pagination = 10,
    applyFilter = false,
    filters = [],
    fontSize = 14,
    headerBg = '#54bd95'
  } = config;

  const [page, setPage] = useState(0);
  const [filterValues, setFilterValues] = useState({});

  const visibleCols = columns.filter(c => COLUMN_MAP[c]);
  const pageSize = Number(pagination) || 10;

  const filtered = useMemo(() => {
    let rows = [...(data || [])];
    if (applyFilter && filters && filters.length > 0) {
      filters.forEach(f => {
        if (f.field && f.value) {
          rows = rows.filter(r => {
            const col = COLUMN_MAP[f.field];
            if (!col) return true;
            const val = col.render ? col.render(r) : (col.key ? r[col.key] : '');
            return String(val).toLowerCase().includes(f.value.toLowerCase());
          });
        }
      });
    }
    if (sortBy === 'Ascending') rows.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sortBy === 'Descending') rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortBy === 'Order date') rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return rows;
  }, [data, applyFilter, filters, sortBy]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  if (!data || data.length === 0) {
    return <div className="widget-no-data">No data available</div>;
  }

  return (
    <div className="table-widget" style={{ '--tw-font': fontSize + 'px' }}>
      <div className="tw-scroll">
        <table className="tw-table">
          <thead>
            <tr style={{ background: headerBg }}>
              {visibleCols.map(col => (
                <th key={col}>{COLUMN_MAP[col].label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={row._id || i}>
                {visibleCols.map(col => {
                  const def = COLUMN_MAP[col];
                  const val = def.render ? def.render(row) : (def.key ? row[def.key] : '');
                  return (
                    <td key={col}>
                      {col === 'status' ? (
                        <span className="tw-status" style={{ color: STATUS_COLOR[val] || 'var(--text-secondary)', background: `${STATUS_COLOR[val]}22` }}>
                          {val}
                        </span>
                      ) : (
                        <span className="tw-cell">{String(val || '—')}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="tw-pagination">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
          <span>{page + 1} / {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
        </div>
      )}
    </div>
  );
}
