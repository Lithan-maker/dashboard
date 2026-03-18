import React, { useState, useEffect } from 'react';
import { Input, Select, Textarea, MultiSelect, Checkbox, ColorPicker, Button } from '../UI';

const AXIS_OPTIONS = [
  { value: 'product', label: 'Product' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'status', label: 'Status' },
  { value: 'createdBy', label: 'Created By' },
];

const METRIC_OPTIONS = [
  { value: 'customerId', label: 'Customer ID' },
  { value: 'firstName', label: 'Customer Name' },
  { value: 'email', label: 'Email ID' },
  { value: 'streetAddress', label: 'Address' },
  { value: 'createdAt', label: 'Order Date' },
  { value: 'product', label: 'Product' },
  { value: 'createdBy', label: 'Created By' },
  { value: 'status', label: 'Status' },
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'quantity', label: 'Quantity' },
];

const NUMERIC_METRICS = ['totalAmount', 'unitPrice', 'quantity'];

const TABLE_COLUMNS = [
  { value: 'orderId', label: 'Order ID' },
  { value: 'firstName', label: 'Customer Name' },
  { value: 'email', label: 'Email ID' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'streetAddress', label: 'Address' },
  { value: 'createdAt', label: 'Order Date' },
  { value: 'product', label: 'Product' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'status', label: 'Status' },
  { value: 'createdBy', label: 'Created By' },
];

const WIDGET_TYPE_LABELS = {
  bar: 'Bar Chart', line: 'Line Chart', area: 'Area Chart',
  scatter: 'Scatter Plot', pie: 'Pie Chart', table: 'Table', kpi: 'KPI'
};

const DEFAULT_CONFIGS = {
  kpi: { metric: '', aggregation: 'count', dataFormat: 'number', decimalPrecision: 0, width: 2, height: 2 },
  bar: { xAxis: '', yAxis: '', chartColor: '#4f6ef7', showDataLabel: false, width: 5, height: 5 },
  line: { xAxis: '', yAxis: '', chartColor: '#34c47c', showDataLabel: false, width: 5, height: 5 },
  area: { xAxis: '', yAxis: '', chartColor: '#f5a623', showDataLabel: false, width: 5, height: 5 },
  scatter: { xAxis: '', yAxis: '', chartColor: '#60b0ff', showDataLabel: false, width: 5, height: 5 },
  pie: { chartData: '', showLegend: true, width: 4, height: 4 },
  table: { columns: [], sortBy: '', pagination: 10, applyFilter: false, filters: [], fontSize: 14, headerBackground: '#54bd95', width: 4, height: 4 },
};

export default function WidgetSettingsPanel({ widget, onUpdate, onClose }) {
  const [cfg, setCfg] = useState({});

  useEffect(() => {
    if (widget) {
      const defaults = DEFAULT_CONFIGS[widget.type] || {};
      setCfg({ ...defaults, ...widget.config, title: widget.title || 'Untitled', description: widget.description || '' });
    }
  }, [widget]);

  if (!widget) return null;

  const set = (key, val) => setCfg(prev => ({ ...prev, [key]: val }));

  const handleSave = () => {
    const { title, description, width, height, ...config } = cfg;
    onUpdate(widget.id, {
      title: title || 'Untitled',
      description,
      w: Math.max(1, parseInt(width) || widget.w),
      h: Math.max(1, parseInt(height) || widget.h),
      config
    });
    onClose();
  };

  const isNumericMetric = NUMERIC_METRICS.includes(cfg.metric);
  const type = widget.type;
  const isChart = ['bar', 'line', 'area', 'scatter'].includes(type);

  return (
    <div className="settings-panel slide-in-right">
      <div className="settings-header">
        <div>
          <h3 className="settings-title">Widget Settings</h3>
          <span className="widget-type-badge">{WIDGET_TYPE_LABELS[type]}</span>
        </div>
        <button className="close-btn" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="settings-body">
        {/* Common */}
        <Input label="Widget Title" value={cfg.title || ''} onChange={e => set('title', e.target.value)} required />
        <Input label="Widget Type" value={WIDGET_TYPE_LABELS[type]} readOnly />
        <Textarea label="Description" value={cfg.description || ''} onChange={e => set('description', e.target.value)} placeholder="Optional description..." />

        {/* Size */}
        <div className="settings-section">
          <h4 className="sub-section-title">Widget Size</h4>
          <div className="form-row-2">
            <Input label="Width (Columns)" type="number" min={1}
              value={cfg.width || ''} onChange={e => set('width', Math.max(1, parseInt(e.target.value) || 1))} required />
            <Input label="Height (Rows)" type="number" min={1}
              value={cfg.height || ''} onChange={e => set('height', Math.max(1, parseInt(e.target.value) || 1))} required />
          </div>
        </div>

        {/* KPI */}
        {type === 'kpi' && (
          <div className="settings-section">
            <h4 className="sub-section-title">Data Settings</h4>
            <Select label="Select Metric" value={cfg.metric || ''} onChange={e => set('metric', e.target.value)} required
              options={METRIC_OPTIONS} />
            <Select label="Aggregation" value={cfg.aggregation || 'count'} onChange={e => set('aggregation', e.target.value)} required
              disabled={!isNumericMetric}
              options={[
                { value: 'sum', label: 'Sum' },
                { value: 'average', label: 'Average' },
                { value: 'count', label: 'Count' },
              ]} />
            <Select label="Data Format" value={cfg.dataFormat || 'number'} onChange={e => set('dataFormat', e.target.value)} required
              options={[{ value: 'number', label: 'Number' }, { value: 'currency', label: 'Currency' }]} />
            <Input label="Decimal Precision" type="number" min={0}
              value={cfg.decimalPrecision ?? 0} onChange={e => set('decimalPrecision', Math.max(0, parseInt(e.target.value) || 0))} required />
          </div>
        )}

        {/* Charts (bar/line/area/scatter) */}
        {isChart && (
          <div className="settings-section">
            <h4 className="sub-section-title">Data Settings</h4>
            <Select label="Choose X-Axis Data" value={cfg.xAxis || ''} onChange={e => set('xAxis', e.target.value)} required options={AXIS_OPTIONS} />
            <Select label="Choose Y-Axis Data" value={cfg.yAxis || ''} onChange={e => set('yAxis', e.target.value)} required options={AXIS_OPTIONS} />
            <h4 className="sub-section-title" style={{ marginTop: '12px' }}>Styling</h4>
            <ColorPicker label="Chart Color" value={cfg.chartColor || '#4f6ef7'} onChange={v => set('chartColor', v)} />
            <Checkbox label="Show Data Label" checked={!!cfg.showDataLabel} onChange={e => set('showDataLabel', e.target.checked)} />
          </div>
        )}

        {/* Pie */}
        {type === 'pie' && (
          <div className="settings-section">
            <h4 className="sub-section-title">Data Settings</h4>
            <Select label="Choose Chart Data" value={cfg.chartData || ''} onChange={e => set('chartData', e.target.value)} required options={AXIS_OPTIONS} />
            <Checkbox label="Show Legend" checked={!!cfg.showLegend} onChange={e => set('showLegend', e.target.checked)} />
          </div>
        )}

        {/* Table */}
        {type === 'table' && (
          <div className="settings-section">
            <h4 className="sub-section-title">Data Settings</h4>
            <MultiSelect label="Choose Columns" value={cfg.columns || []}
              onChange={v => set('columns', v)} options={TABLE_COLUMNS} />
            <Select label="Sort By" value={cfg.sortBy || ''} onChange={e => set('sortBy', e.target.value)}
              options={[
                { value: 'asc', label: 'Ascending' },
                { value: 'desc', label: 'Descending' },
                { value: 'date', label: 'Order Date' },
              ]} />
            <Select label="Pagination" value={cfg.pagination || 10} onChange={e => set('pagination', parseInt(e.target.value))}
              options={[{ value: 5, label: '5' }, { value: 10, label: '10' }, { value: 15, label: '15' }]} />
            <Checkbox label="Apply Filter" checked={!!cfg.applyFilter} onChange={e => set('applyFilter', e.target.checked)} />
            {cfg.applyFilter && (
              <div className="filter-area">
                <TableFilters filters={cfg.filters || []} onChange={v => set('filters', v)} />
              </div>
            )}
            <h4 className="sub-section-title" style={{ marginTop: '12px' }}>Styling</h4>
            <Input label="Font Size" type="number" min={12} max={18}
              value={cfg.fontSize || 14} onChange={e => set('fontSize', Math.min(18, Math.max(12, parseInt(e.target.value) || 14)))} />
            <ColorPicker label="Header Background" value={cfg.headerBackground || '#54bd95'} onChange={v => set('headerBackground', v)} />
          </div>
        )}
      </div>

      <div className="settings-footer">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Apply</Button>
      </div>

      <style>{`
        .settings-panel {
          position: fixed; right: 0; top: 0; height: 100vh; width: 360px;
          background: var(--bg-card); border-left: 1px solid var(--border);
          display: flex; flex-direction: column; z-index: 300;
          box-shadow: -8px 0 32px rgba(0,0,0,0.4);
        }
        .settings-header {
          padding: 20px; border-bottom: 1px solid var(--border);
          display: flex; align-items: flex-start; justify-content: space-between;
        }
        .settings-title { font-family: var(--font-display); font-size: 0.975rem; font-weight: 600; }
        .widget-type-badge {
          display: inline-block; margin-top: 4px;
          padding: 2px 8px; border-radius: 10px;
          background: var(--accent-light); color: var(--accent);
          font-size: 0.75rem; font-weight: 500;
        }
        .close-btn {
          background: none; border: 1px solid var(--border); border-radius: var(--radius-sm);
          color: var(--text-secondary); cursor: pointer;
          width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
          transition: all var(--transition); flex-shrink: 0;
        }
        .close-btn:hover { background: var(--danger-light); color: var(--danger); border-color: var(--danger); }
        .settings-body {
          flex: 1; overflow-y: auto; padding: 20px;
          display: flex; flex-direction: column; gap: 14px;
        }
        .settings-section { display: flex; flex-direction: column; gap: 12px; }
        .sub-section-title {
          font-size: 0.8rem; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.06em; color: var(--accent);
          padding-bottom: 8px; border-bottom: 1px solid var(--border);
        }
        .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .settings-footer {
          padding: 16px 20px; border-top: 1px solid var(--border);
          display: flex; gap: 10px; justify-content: flex-end;
        }
        .filter-area {
          background: var(--bg-elevated); border: 1px solid var(--border);
          border-radius: var(--radius); padding: 12px;
        }
        @media (max-width: 480px) { .settings-panel { width: 100%; } }
      `}</style>
    </div>
  );
}

function TableFilters({ filters, onChange }) {
  const addFilter = () => onChange([...filters, { column: '', operator: 'equals', value: '' }]);
  const removeFilter = (i) => onChange(filters.filter((_, idx) => idx !== i));
  const updateFilter = (i, key, val) => {
    const next = [...filters];
    next[i] = { ...next[i], [key]: val };
    onChange(next);
  };

  const COL_OPTIONS = [
    { value: 'status', label: 'Status' }, { value: 'product', label: 'Product' },
    { value: 'createdBy', label: 'Created By' }, { value: 'country', label: 'Country' },
  ];
  const OP_OPTIONS = [
    { value: 'equals', label: 'Equals' }, { value: 'contains', label: 'Contains' },
    { value: 'not_equals', label: 'Not Equals' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {filters.map((f, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
          <Select value={f.column} onChange={e => updateFilter(i, 'column', e.target.value)} options={COL_OPTIONS} />
          <Select value={f.operator} onChange={e => updateFilter(i, 'operator', e.target.value)} options={OP_OPTIONS} />
          <input className="form-input" value={f.value} onChange={e => updateFilter(i, 'value', e.target.value)} placeholder="Value" style={{ flex: 1 }} />
          <button onClick={() => removeFilter(i)} style={{ background: 'var(--danger-light)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      ))}
      <button onClick={addFilter} style={{ background: 'var(--accent-light)', border: '1px dashed var(--accent)', borderRadius: 'var(--radius-sm)', color: 'var(--accent)', cursor: 'pointer', padding: '8px 12px', fontSize: '0.8rem', fontWeight: 500 }}>
        + Add Filter
      </button>
    </div>
  );
}
