import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { v4 as uuidv4 } from 'uuid';
import { useApp } from '../context/AppContext';
import { saveDashboard } from '../utils/api';
import WidgetPanel from '../components/Dashboard/WidgetPanel';
import WidgetConfigPanel from '../components/Dashboard/WidgetConfigPanel';
import WidgetRenderer from '../components/Widgets/WidgetRenderer';
import { Button, ConfirmDialog, showToast } from '../components/UI';
import './DashboardConfigPage.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

const WIDGET_DEFAULTS = {
  kpi:     { title: 'KPI Value',    description: '', w: 3, h: 3, config: { metric: 'totalAmount', aggregation: 'sum', dataFormat: 'number', decimalPrecision: 0 } },
  bar:     { title: 'Bar Chart',    description: '', w: 6, h: 5, config: { xAxis: 'product', yAxis: 'totalAmount', chartColor: '#4f6ef7', showDataLabel: false } },
  line:    { title: 'Line Chart',   description: '', w: 6, h: 5, config: { xAxis: 'product', yAxis: 'totalAmount', chartColor: '#34c47c', showDataLabel: false } },
  area:    { title: 'Area Chart',   description: '', w: 6, h: 5, config: { xAxis: 'product', yAxis: 'totalAmount', chartColor: '#60b0ff', showDataLabel: false } },
  scatter: { title: 'Scatter Plot', description: '', w: 6, h: 5, config: { xAxis: 'product', yAxis: 'totalAmount', chartColor: '#f5a623', showDataLabel: false } },
  pie:     { title: 'Pie Chart',    description: '', w: 4, h: 5, config: { chartData: 'product', showLegend: true } },
  table:   { title: 'Table',        description: '', w: 6, h: 5, config: { columns: ['customerName','product','totalAmount','status'], sortBy: '', pagination: 10, applyFilter: false, filters: [], fontSize: 14, headerBg: '#54bd95' } },
};

const BREAKPOINTS = { lg: 1200, md: 768, sm: 480 };
const COLS        = { lg: 12,   md: 8,   sm: 4 };
const DATE_OPTS   = [
  { value: 'all',    label: 'All time'     },
  { value: 'today',  label: 'Today'        },
  { value: 'last7',  label: 'Last 7 Days'  },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'last90', label: 'Last 90 Days' },
];

export default function DashboardConfigPage() {
  const navigate = useNavigate();
  const { dashboard, loadDashboard, dateFilter, setDateFilter } = useApp();

  const [widgets,       setWidgets]       = useState([]);
  const [layouts,       setLayouts]       = useState({ lg: [], md: [], sm: [] });
  const [selectedId,    setSelectedId]    = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [saving,        setSaving]        = useState(false);
  const [isDragOver,    setIsDragOver]    = useState(false);

  useEffect(() => { loadDashboard(); }, []);

  useEffect(() => {
    if (dashboard?.widgets?.length) {
      setWidgets(dashboard.widgets);
      const lg = dashboard.widgets.map(w => ({
        i: w.id, x: w.x ?? 0, y: w.y ?? Infinity,
        w: w.w ?? 4, h: w.h ?? 4, minW: 1, minH: 1,
      }));
      setLayouts({ lg, md: lg, sm: lg });
    }
  }, [dashboard]);

  const addWidget = useCallback((type) => {
    const id  = uuidv4();
    const def = WIDGET_DEFAULTS[type] || { title: type, description: '', w: 4, h: 4, config: {} };
    const newWidget = { id, type, title: def.title, description: def.description, config: { ...def.config } };
    const newItem   = { i: id, x: 0, y: Infinity, w: def.w, h: def.h, minW: 1, minH: 1 };
    setWidgets(prev => [...prev, newWidget]);
    setLayouts(prev => ({
      lg: [...(prev.lg || []), newItem],
      md: [...(prev.md || []), { ...newItem, w: Math.min(def.w, 8) }],
      sm: [...(prev.sm || []), { ...newItem, w: Math.min(def.w, 4) }],
    }));
    setSelectedId(id);
  }, []);

  const handleLayoutChange = (_cur, allLayouts) => setLayouts(allLayouts);

  const handleWidgetUpdate = useCallback((id, updates) => {
    setWidgets(prev => prev.map(w => {
      if (w.id !== id) return w;
      return {
        ...w,
        title:       updates.title       !== undefined ? updates.title       : w.title,
        description: updates.description !== undefined ? updates.description : w.description,
        config:      updates.config      !== undefined ? updates.config      : w.config,
        w:           updates.w           !== undefined ? updates.w           : w.w,
        h:           updates.h           !== undefined ? updates.h           : w.h,
      };
    }));
    if (updates.w !== undefined || updates.h !== undefined) {
      setLayouts(prev => {
        const patch = (l) => l.map(item =>
          item.i === id ? { ...item, w: updates.w ?? item.w, h: updates.h ?? item.h } : item
        );
        return { lg: patch(prev.lg||[]), md: patch(prev.md||[]), sm: patch(prev.sm||[]) };
      });
    }
  }, []);

  const handleDelete = () => {
    const id = deleteConfirm;
    setWidgets(prev => prev.filter(w => w.id !== id));
    setLayouts(prev => ({
      lg: (prev.lg||[]).filter(l => l.i !== id),
      md: (prev.md||[]).filter(l => l.i !== id),
      sm: (prev.sm||[]).filter(l => l.i !== id),
    }));
    if (selectedId === id) setSelectedId(null);
    setDeleteConfirm(null);
    showToast('Widget removed');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const lgLayout = layouts.lg || [];
      const widgetsToSave = widgets.map(w => {
        const pos = lgLayout.find(l => l.i === w.id) || {};
        return { ...w, x: pos.x ?? 0, y: pos.y ?? 0, w: pos.w ?? w.w ?? 4, h: pos.h ?? w.h ?? 4 };
      });
      await saveDashboard({ widgets: widgetsToSave, dateFilter });
      showToast('Dashboard saved successfully!');
      navigate('/dashboard');
    } catch {
      showToast('Error saving dashboard', 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectedWidget = widgets.find(w => w.id === selectedId);

  return (
    <div className="config-page fade-in">

      {/* Toolbar */}
      <div className="config-toolbar">
        <div className="toolbar-left">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>}>
            Back
          </Button>
          <div className="date-filter-group">
            <label className="filter-label">Show data for</label>
            <select className="filter-select" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
              {DATE_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <div className="toolbar-right">
          <span className="widget-count">{widgets.length} widget{widgets.length !== 1 ? 's' : ''}</span>
          <Button size="sm" onClick={handleSave} disabled={saving}
            icon={saving ? <span className="spinner" style={{ width:14, height:14 }} /> :
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>}>
            Save Configuration
          </Button>
        </div>
      </div>

      {/* Body: palette | canvas | settings */}
      <div className="config-body">

        {/* LEFT palette */}
        <aside className="config-palette">
          <WidgetPanel onDragStart={() => {}} onAdd={addWidget} />
        </aside>

        {/* CENTER canvas */}
        <div
          className={`config-canvas ${isDragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault(); setIsDragOver(false);
            const type = e.dataTransfer.getData('widgetType');
            if (type) addWidget(type);
          }}
        >
          {widgets.length === 0 ? (
            <div className="canvas-empty">
              <div className="canvas-empty-icon">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                  <rect x="3" y="3" width="7" height="7" rx="1"/>
                  <rect x="14" y="3" width="7" height="7" rx="1"/>
                  <rect x="3" y="14" width="7" height="7" rx="1"/>
                  <rect x="14" y="14" width="7" height="7" rx="1"/>
                </svg>
              </div>
              <h3>Empty Canvas</h3>
              <p>Click <strong>+</strong> on any widget in the left panel, or drag it here</p>
            </div>
          ) : (
            <ResponsiveGridLayout
              className="layout"
              layouts={layouts}
              breakpoints={BREAKPOINTS}
              cols={COLS}
              rowHeight={80}
              onLayoutChange={handleLayoutChange}
              draggableHandle=".widget-drag-handle"
              margin={[12, 12]}
              containerPadding={[4, 4]}
              isResizable
              isDraggable
            >
              {widgets.map(widget => {
                const pos = (layouts.lg || []).find(l => l.i === widget.id) || {};
                return (
                  <div
                    key={widget.id}
                    data-grid={{ x: pos.x??0, y: pos.y??Infinity, w: pos.w??widget.w??4, h: pos.h??widget.h??4, minW:1, minH:1 }}
                    className={`canvas-widget-wrapper ${selectedId === widget.id ? 'selected' : ''}`}
                    onClick={() => setSelectedId(widget.id)}
                  >
                    <div className="widget-drag-handle" title="Drag to move" />
                    <div className="widget-actions-overlay">
                      <button className="wao-btn" title="Settings"
                        onClick={(e) => { e.stopPropagation(); setSelectedId(widget.id); }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="3"/>
                          <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
                        </svg>
                      </button>
                      <button className="wao-btn danger" title="Delete"
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(widget.id); }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                          <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                        </svg>
                      </button>
                    </div>
                    <div className="canvas-widget-inner">
                      <WidgetRenderer widget={widget} dateFilter={dateFilter} readOnly={false} isSelected={selectedId === widget.id} />
                    </div>
                  </div>
                );
              })}
            </ResponsiveGridLayout>
          )}
        </div>

        {/* RIGHT settings panel */}
        {selectedWidget && (
          <aside className="config-settings slide-in-right">
            <WidgetConfigPanel
              widget={selectedWidget}
              onUpdate={(updates) => handleWidgetUpdate(selectedId, updates)}
              onClose={() => setSelectedId(null)}
            />
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Remove Widget"
        message="Are you sure you want to remove this widget from the dashboard?"
      />
    </div>
  );
}
