import React from 'react';
import { Input, Textarea, Select, MultiSelect, Checkbox, ColorPicker } from '../UI';
import './WidgetConfigPanel.css';

const AXIS_OPTIONS = [
  { value: 'product', label: 'Product' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'status', label: 'Status' },
  { value: 'createdBy', label: 'Created By' },
];

const METRIC_OPTIONS = [
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'status', label: 'Status' },
  { value: 'product', label: 'Product' },
  { value: 'createdBy', label: 'Created By' },
  { value: 'email', label: 'Email ID' },
  { value: 'firstName', label: 'Customer Name' },
  { value: '_id', label: 'Customer ID' },
];

const TABLE_COLUMNS = [
  { value: 'customerId', label: 'Customer ID' },
  { value: 'customerName', label: 'Customer Name' },
  { value: 'email', label: 'Email ID' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'address', label: 'Address' },
  { value: 'orderId', label: 'Order ID' },
  { value: 'orderDate', label: 'Order Date' },
  { value: 'product', label: 'Product' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unitPrice', label: 'Unit Price' },
  { value: 'totalAmount', label: 'Total Amount' },
  { value: 'status', label: 'Status' },
  { value: 'createdBy', label: 'Created By' },
];

const NUMERIC_FIELDS = ['totalAmount', 'unitPrice', 'quantity'];

const TYPE_LABELS = {
  bar: 'Bar Chart', line: 'Line Chart', pie: 'Pie Chart',
  area: 'Area Chart', scatter: 'Scatter Plot', table: 'Table', kpi: 'KPI'
};

export default function WidgetConfigPanel({ widget, onUpdate, onClose }) {
  if (!widget) return null;
  const cfg = widget.config || {};

  const setTop = (field) => (e) => {
    const val = e?.target ? e.target.value : e;
    onUpdate({ [field]: val });
  };

  const setCfg = (field) => (e) => {
    const val = e?.target ? e.target.value : e;
    onUpdate({ config: { ...cfg, [field]: val } });
  };

  const setCfgDirect = (field, val) => {
    onUpdate({ config: { ...cfg, [field]: val } });
  };

  const isNumericMetric = NUMERIC_FIELDS.includes(cfg.metric);

  const addFilter = () => {
    const filters = [...(cfg.filters || []), { field: 'status', operator: 'equals', value: '' }];
    setCfgDirect('filters', filters);
  };

  const updateFilter = (i, key, val) => {
    const filters = (cfg.filters || []).map((f, idx) => idx === i ? { ...f, [key]: val } : f);
    setCfgDirect('filters', filters);
  };

  const removeFilter = (i) => {
    const filters = (cfg.filters || []).filter((_, idx) => idx !== i);
    setCfgDirect('filters', filters);
  };

  return (
    <div className="wcp">
      <div className="wcp-header">
        <h3 className="wcp-title">Widget Settings</h3>
        <button className="wcp-close" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="wcp-body">
        {/* General */}
        <section className="wcp-section">
          <Input
            label="Widget Title"
            value={widget.title || ''}
            onChange={setTop('title')}
            required
            placeholder="Untitled"
          />
          <Input
            label="Widget Type"
            value={TYPE_LABELS[widget.type] || widget.type}
            readOnly
          />
          <Textarea
            label="Description"
            value={widget.description || ''}
            onChange={setTop('description')}
            placeholder="Optional description..."
            rows={2}
          />
        </section>

        {/* Widget Size */}
        <section className="wcp-section">
          <h4 className="wcp-section-title">Widget Size</h4>
          <div className="wcp-row">
            <Input
              label="Width (Columns)"
              type="number"
              value={widget.w || 4}
              onChange={(e) => onUpdate({ w: Math.max(1, parseInt(e.target.value) || 1) })}
              min={1}
              required
            />
            <Input
              label="Height (Rows)"
              type="number"
              value={widget.h || 4}
              onChange={(e) => onUpdate({ h: Math.max(1, parseInt(e.target.value) || 1) })}
              min={1}
              required
            />
          </div>
        </section>

        {/* Data Settings */}
        <section className="wcp-section">
          <h4 className="wcp-section-title">Data Settings</h4>

          {/* KPI */}
          {widget.type === 'kpi' && (
            <>
              <Select label="Select Metric" value={cfg.metric || ''} onChange={setCfg('metric')} options={METRIC_OPTIONS} required />
              <Select
                label="Aggregation"
                value={cfg.aggregation || ''}
                onChange={setCfg('aggregation')}
                options={[
                  { value: 'sum', label: 'Sum' },
                  { value: 'average', label: 'Average' },
                  { value: 'count', label: 'Count' },
                ]}
                disabled={!isNumericMetric}
                required
              />
              <Select
                label="Data Format"
                value={cfg.dataFormat || 'number'}
                onChange={setCfg('dataFormat')}
                options={[{ value: 'number', label: 'Number' }, { value: 'currency', label: 'Currency' }]}
                required
              />
              <Input
                label="Decimal Precision"
                type="number"
                value={cfg.decimalPrecision ?? 0}
                onChange={(e) => setCfgDirect('decimalPrecision', Math.max(0, parseInt(e.target.value) || 0))}
                min={0}
                required
              />
            </>
          )}

          {/* Charts (bar, line, area, scatter) */}
          {['bar','line','area','scatter'].includes(widget.type) && (
            <>
              <Select label="X-Axis Data" value={cfg.xAxis || ''} onChange={setCfg('xAxis')} options={AXIS_OPTIONS} required />
              <Select label="Y-Axis Data" value={cfg.yAxis || ''} onChange={setCfg('yAxis')} options={AXIS_OPTIONS} required />
            </>
          )}

          {/* Pie */}
          {widget.type === 'pie' && (
            <Select label="Chart Data" value={cfg.chartData || ''} onChange={setCfg('chartData')} options={AXIS_OPTIONS} required />
          )}

          {/* Table */}
          {widget.type === 'table' && (
            <>
              <MultiSelect
                label="Choose Columns"
                value={cfg.columns || []}
                onChange={(v) => setCfgDirect('columns', v)}
                options={TABLE_COLUMNS}
              />
              <Select
                label="Sort By"
                value={cfg.sortBy || ''}
                onChange={setCfg('sortBy')}
                options={[
                  { value: 'Ascending', label: 'Ascending' },
                  { value: 'Descending', label: 'Descending' },
                  { value: 'Order date', label: 'Order Date' },
                ]}
              />
              <Select
                label="Pagination"
                value={cfg.pagination || 10}
                onChange={(e) => setCfgDirect('pagination', Number(e.target.value))}
                options={[
                  { value: 5, label: '5 rows' },
                  { value: 10, label: '10 rows' },
                  { value: 15, label: '15 rows' },
                ]}
              />
              <div className="wcp-filter-block">
                <Checkbox
                  label="Apply Filter"
                  checked={cfg.applyFilter || false}
                  onChange={(e) => setCfgDirect('applyFilter', e.target.checked)}
                />
                {cfg.applyFilter && (
                  <div className="wcp-filters">
                    {(cfg.filters || []).map((f, i) => (
                      <div key={i} className="wcp-filter-row">
                        <select
                          className="form-select"
                          value={f.field}
                          onChange={(e) => updateFilter(i, 'field', e.target.value)}
                          style={{ flex: 1 }}
                        >
                          {TABLE_COLUMNS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                        <input
                          className="form-input"
                          placeholder="Value"
                          value={f.value}
                          onChange={(e) => updateFilter(i, 'value', e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <button className="wcp-remove-filter" onClick={() => removeFilter(i)}>×</button>
                      </div>
                    ))}
                    <button className="wcp-add-filter" onClick={addFilter}>+ Add Filter</button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* Styling */}
        {['bar','line','area','scatter'].includes(widget.type) && (
          <section className="wcp-section">
            <h4 className="wcp-section-title">Styling</h4>
            <ColorPicker
              label="Chart Color"
              value={cfg.chartColor || '#4f6ef7'}
              onChange={(v) => setCfgDirect('chartColor', v)}
            />
            <Checkbox
              label="Show Data Label"
              checked={cfg.showDataLabel || false}
              onChange={(e) => setCfgDirect('showDataLabel', e.target.checked)}
            />
          </section>
        )}

        {widget.type === 'pie' && (
          <section className="wcp-section">
            <h4 className="wcp-section-title">Styling</h4>
            <Checkbox
              label="Show Legend"
              checked={cfg.showLegend !== false}
              onChange={(e) => setCfgDirect('showLegend', e.target.checked)}
            />
          </section>
        )}

        {widget.type === 'table' && (
          <section className="wcp-section">
            <h4 className="wcp-section-title">Styling</h4>
            <Input
              label="Font Size"
              type="number"
              value={cfg.fontSize || 14}
              onChange={(e) => {
                const v = Math.min(18, Math.max(12, parseInt(e.target.value) || 14));
                setCfgDirect('fontSize', v);
              }}
              min={12}
              max={18}
            />
            <ColorPicker
              label="Header Background"
              value={cfg.headerBg || '#54bd95'}
              onChange={(v) => setCfgDirect('headerBg', v)}
            />
          </section>
        )}
      </div>
    </div>
  );
}
