import React from 'react';
import './KPIWidget.css';

const METRIC_LABELS = {
  totalAmount: 'Total Amount', unitPrice: 'Unit Price', quantity: 'Quantity',
  status: 'Status', product: 'Product', createdBy: 'Created By',
  email: 'Email', firstName: 'Customer Name', orderId: 'Order ID'
};

export default function KPIWidget({ value, config = {} }) {
  const { metric, aggregation, dataFormat, decimalPrecision = 0 } = config;

  const formatValue = (v) => {
    if (v === null || v === undefined) return '—';
    const num = Number(v);
    if (isNaN(num)) return String(v);
    const fixed = num.toFixed(Number(decimalPrecision) || 0);
    if (dataFormat === 'currency') return `$${Number(fixed).toLocaleString()}`;
    return Number(fixed).toLocaleString();
  };

  const label = METRIC_LABELS[metric] || metric || 'Metric';
  const aggLabel = aggregation ? aggregation.charAt(0).toUpperCase() + aggregation.slice(1) : '';

  return (
    <div className="kpi-widget">
      <div className="kpi-value">{formatValue(value)}</div>
      <div className="kpi-meta">
        <span className="kpi-label">{label}</span>
        {aggLabel && <span className="kpi-agg">{aggLabel}</span>}
      </div>
    </div>
  );
}
