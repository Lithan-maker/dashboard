import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList
} from 'recharts';
import { getChartData, getPieData, getAggregatedData, getOrders } from '../../utils/api';

const PIE_COLORS = ['#4f6ef7','#34c47c','#f5a623','#f05252','#60b0ff','#a78bfa','#fb7185','#34d399'];

const COLUMN_LABELS = {
  orderId: 'Order ID', firstName: 'Customer', email: 'Email',
  phone: 'Phone', streetAddress: 'Address', createdAt: 'Order Date',
  product: 'Product', quantity: 'Qty', unitPrice: 'Unit Price',
  totalAmount: 'Total', status: 'Status', createdBy: 'Created By'
};

function LoadingState() {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', minHeight:80 }}>
      <span className="spinner" />
    </div>
  );
}

function NoDataState() {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', color:'var(--text-muted)', gap:8, minHeight:80 }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <span style={{ fontSize:'0.8rem' }}>No data available</span>
    </div>
  );
}

// KPI Widget
export function KPIWidget({ config, dateFilter }) {
  const [value, setValue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await getAggregatedData(config.metric || 'totalAmount', config.aggregation || 'count', dateFilter);
        if (!cancelled) setValue(res.data.value);
      } catch { if (!cancelled) setValue(0); }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, [config.metric, config.aggregation, dateFilter]);

  const formatValue = (v) => {
    if (v === null || v === undefined) return '—';
    const precision = config.decimalPrecision ?? 0;
    const num = Number(v).toFixed(precision);
    if (config.dataFormat === 'currency') return `$${Number(num).toLocaleString()}`;
    return Number(num).toLocaleString();
  };

  return (
    <div className="kpi-widget">
      {loading ? <LoadingState /> : (
        <>
          <div className="kpi-value">{formatValue(value)}</div>
          <div className="kpi-meta">
            <span>{config.metric || 'Value'}</span>
            {config.aggregation && <span className="kpi-agg">{config.aggregation}</span>}
          </div>
        </>
      )}
      <style>{`
        .kpi-widget { display:flex; flex-direction:column; justify-content:center; align-items:flex-start; height:100%; padding:4px 8px; }
        .kpi-value { font-family:var(--font-display); font-size:clamp(1.5rem, 4vw, 2.5rem); font-weight:800; color:var(--text-primary); line-height:1.1; }
        .kpi-meta { display:flex; align-items:center; gap:8px; margin-top:6px; color:var(--text-muted); font-size:0.8rem; }
        .kpi-agg { background:var(--accent-light); color:var(--accent); border-radius:8px; padding:2px 8px; font-size:0.7rem; font-weight:600; text-transform:uppercase; }
      `}</style>
    </div>
  );
}

// Chart Widget (bar/line/area/scatter)
export function ChartWidget({ type, config, dateFilter }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!config.xAxis || !config.yAxis) { setLoading(false); return; }
      setLoading(true);
      try {
        const res = await getChartData(config.xAxis, config.yAxis, dateFilter);
        if (!cancelled) setData(res.data.data || []);
      } catch { if (!cancelled) setData([]); }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, [config.xAxis, config.yAxis, dateFilter]);

  if (loading) return <LoadingState />;
  if (!data.length) return <NoDataState />;

  const color = config.chartColor || '#4f6ef7';
  const showLabel = config.showDataLabel;

  const commonProps = {
    data,
    margin: { top: showLabel ? 20 : 8, right: 8, left: 0, bottom: 8 }
  };

  const axisStyle = { fill: 'var(--text-muted)', fontSize: 11 };
  const tooltipStyle = { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' };

  const renderChart = () => {
    if (type === 'bar') return (
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="label" tick={axisStyle} />
        <YAxis tick={axisStyle} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="value" fill={color} radius={[4,4,0,0]}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fill: 'var(--text-secondary)', fontSize: 11 }} />}
        </Bar>
      </BarChart>
    );
    if (type === 'line') return (
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="label" tick={axisStyle} />
        <YAxis tick={axisStyle} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 4 }}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fill: 'var(--text-secondary)', fontSize: 11 }} />}
        </Line>
      </LineChart>
    );
    if (type === 'area') return (
      <AreaChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="label" tick={axisStyle} />
        <YAxis tick={axisStyle} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="value" stroke={color} fill={color + '33'} strokeWidth={2}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fill: 'var(--text-secondary)', fontSize: 11 }} />}
        </Area>
      </AreaChart>
    );
    if (type === 'scatter') return (
      <ScatterChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="label" tick={axisStyle} name={config.xAxis} />
        <YAxis dataKey="value" tick={axisStyle} name={config.yAxis} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
        <Scatter data={data} fill={color} />
      </ScatterChart>
    );
    return null;
  };

  return (
    <div style={{ width:'100%', height:'100%', minHeight:120 }}>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
}

// Pie Widget
export function PieWidget({ config, dateFilter }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!config.chartData) { setLoading(false); return; }
      setLoading(true);
      try {
        const res = await getPieData(config.chartData, dateFilter);
        if (!cancelled) setData(res.data.data || []);
      } catch { if (!cancelled) setData([]); }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, [config.chartData, dateFilter]);

  if (loading) return <LoadingState />;
  if (!data.length) return <NoDataState />;

  return (
    <div style={{ width:'100%', height:'100%', minHeight:120 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius="70%" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine>
            {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border)', borderRadius:'8px', color:'var(--text-primary)' }} />
          {config.showLegend && <Legend wrapperStyle={{ color:'var(--text-secondary)', fontSize:12 }} />}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// Table Widget
export function TableWidget({ config, dateFilter }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => { setPage(0); }, [config, dateFilter]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await getOrders(dateFilter);
        let data = res.data.data || [];

        // Apply filters
        if (config.applyFilter && config.filters?.length) {
          config.filters.forEach(f => {
            if (!f.column || !f.value) return;
            data = data.filter(row => {
              const v = String(row[f.column] || '').toLowerCase();
              const fv = String(f.value).toLowerCase();
              if (f.operator === 'equals') return v === fv;
              if (f.operator === 'contains') return v.includes(fv);
              if (f.operator === 'not_equals') return v !== fv;
              return true;
            });
          });
        }

        // Sort
        if (config.sortBy === 'asc') data = [...data].sort((a,b) => String(a.totalAmount||0) - String(b.totalAmount||0));
        else if (config.sortBy === 'desc') data = [...data].sort((a,b) => b.totalAmount - a.totalAmount);
        else if (config.sortBy === 'date') data = [...data].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

        if (!cancelled) setRows(data);
      } catch { if (!cancelled) setRows([]); }
      finally { if (!cancelled) setLoading(false); }
    };
    load();
    return () => { cancelled = true; };
  }, [config, dateFilter]);

  if (loading) return <LoadingState />;
  if (!rows.length) return <NoDataState />;

  const columns = (config.columns?.length ? config.columns : ['firstName','product','status','totalAmount']);
  const pageSize = config.pagination || 10;
  const totalPages = Math.ceil(rows.length / pageSize);
  const pageRows = rows.slice(page * pageSize, (page + 1) * pageSize);

  const formatCell = (col, row) => {
    if (col === 'orderId') return row.orderId || `ORD-${row._id?.slice(-6).toUpperCase()}`;
    if (col === 'firstName') return `${row.firstName || ''} ${row.lastName || ''}`.trim();
    if (col === 'createdAt') return new Date(row.createdAt).toLocaleDateString();
    if (col === 'unitPrice') return `$${Number(row[col]||0).toFixed(2)}`;
    if (col === 'totalAmount') return `$${Number(row[col]||0).toFixed(2)}`;
    return row[col] || '—';
  };

  const fs = config.fontSize || 14;
  const headerBg = config.headerBackground || '#54bd95';

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <div style={{ flex:1, overflow:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize: `${fs}px` }}>
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col} style={{
                  padding:'8px 12px', textAlign:'left', background: headerBg,
                  color:'#fff', fontWeight:600, fontSize:`${Math.max(11, fs-2)}px`,
                  whiteSpace:'nowrap', position:'sticky', top:0
                }}>{COLUMN_LABELS[col] || col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={row._id} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-elevated)' }}>
                {columns.map(col => (
                  <td key={col} style={{ padding:'7px 12px', color:'var(--text-secondary)', borderBottom:'1px solid var(--border-subtle)', whiteSpace:'nowrap' }}>
                    {formatCell(col, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 12px', borderTop:'1px solid var(--border)', background:'var(--bg-card)', fontSize:'0.75rem', color:'var(--text-muted)' }}>
          <span>{rows.length} records · Page {page+1}/{totalPages}</span>
          <div style={{ display:'flex', gap:4 }}>
            <button onClick={() => setPage(p => Math.max(0,p-1))} disabled={page===0} style={{ background:'var(--bg-elevated)', border:'1px solid var(--border)', borderRadius:'4px', color:'var(--text-secondary)', cursor:'pointer', padding:'3px 8px', opacity: page===0 ? 0.4:1 }}>‹</button>
            <button onClick={() => setPage(p => Math.min(totalPages-1,p+1))} disabled={page===totalPages-1} style={{ background:'var(--bg-elevated)', border:'1px solid var(--border)', borderRadius:'4px', color:'var(--text-secondary)', cursor:'pointer', padding:'3px 8px', opacity: page===totalPages-1?0.4:1 }}>›</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Default export — routes to correct widget by type
export default function WidgetRenderer({ widget, dateFilter, readOnly, isSelected }) {
  const cfg = widget?.config || {};
  const type = widget?.type;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '8px 12px 12px' }}>
      <div style={{ marginBottom: 6, flexShrink: 0 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {widget?.title || 'Untitled'}
        </div>
        {widget?.description && (
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {widget.description}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        {type === 'kpi'                                          && <KPIWidget     config={cfg} dateFilter={dateFilter} />}
        {(type === 'bar' || type === 'line' || type === 'area' || type === 'scatter') && <ChartWidget type={type} config={cfg} dateFilter={dateFilter} />}
        {type === 'pie'                                          && <PieWidget     config={cfg} dateFilter={dateFilter} />}
        {type === 'table'                                        && <TableWidget   config={cfg} dateFilter={dateFilter} />}
      </div>
    </div>
  );
}
