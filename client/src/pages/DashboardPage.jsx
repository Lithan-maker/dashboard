import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Responsive, WidthProvider } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useApp } from '../context/AppContext';
import WidgetCard from '../components/Widgets/WidgetCard';
import { Button, EmptyState } from '../components/UI';

const ResponsiveGridLayout = WidthProvider(Responsive);
const BREAKPOINTS = { lg: 1200, md: 768, sm: 480 };
const COLS = { lg: 12, md: 8, sm: 4 };

export default function DashboardPage() {
  const navigate = useNavigate();
  const { dashboard, loadDashboard, dashboardLoading } = useApp();
  const [dateFilter, setDateFilter] = useState('all');
  const [layouts, setLayouts] = useState({ lg: [], md: [], sm: [] });

  useEffect(() => { loadDashboard(); }, []);

  useEffect(() => {
    if (dashboard) {
      setDateFilter(dashboard.dateFilter || 'all');
      if (dashboard.widgets?.length) {
        const lg = dashboard.widgets.map(w => ({
          i: w.id, x: w.x || 0, y: w.y || 0, w: w.w || 4, h: w.h || 4,
          minW: 1, minH: 1, static: true
        }));
        setLayouts({ lg, md: lg, sm: lg });
      }
    }
  }, [dashboard]);

  if (dashboardLoading) return (
    <div style={{ display:'flex', justifyContent:'center', padding:'80px' }}>
      <span className="spinner" style={{ width:36, height:36 }} />
    </div>
  );

  const hasWidgets = dashboard?.widgets?.length > 0;

  return (
    <div className="dashboard-page fade-in">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h2 className="dash-title">Dashboard</h2>
          {hasWidgets && <p className="dash-sub">{dashboard.widgets.length} widget{dashboard.widgets.length !== 1 ? 's' : ''} configured</p>}
        </div>
        <div className="dash-actions">
          {hasWidgets && (
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <label style={{ fontSize:'0.8125rem', color:'var(--text-muted)' }}>Show data for</label>
              <select
                className="form-select"
                style={{ width:'auto', fontSize:'0.8125rem' }}
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
              >
                <option value="all">All time</option>
                <option value="today">Today</option>
                <option value="last7">Last 7 Days</option>
                <option value="last30">Last 30 Days</option>
                <option value="last90">Last 90 Days</option>
              </select>
            </div>
          )}
          <Button
            variant="primary"
            onClick={() => navigate('/dashboard/configure')}
            icon={
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
            }
          >
            Configure Dashboard
          </Button>
        </div>
      </div>

      {/* Content */}
      {!hasWidgets ? (
        <EmptyState
          icon={
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          }
          title="No widgets configured"
          description="Your dashboard is empty. Click Configure Dashboard to start adding widgets."
          action={
            <Button variant="primary" onClick={() => navigate('/dashboard/configure')}>
              Configure Dashboard
            </Button>
          }
        />
      ) : (
        <div className="grid-wrapper">
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={BREAKPOINTS}
            cols={COLS}
            rowHeight={80}
            margin={[12, 12]}
            containerPadding={[0, 0]}
            isDraggable={false}
            isResizable={false}
            useCSSTransforms
          >
            {dashboard.widgets.map(widget => (
              <div key={widget.id}>
                <WidgetCard widget={widget} dateFilter={dateFilter} isConfigMode={false} />
              </div>
            ))}
          </ResponsiveGridLayout>
        </div>
      )}

      <style>{`
        .dashboard-page { display: flex; flex-direction: column; gap: 20px; }
        .dash-header {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        }
        .dash-title { font-family: var(--font-display); font-size: 1.25rem; font-weight: 700; margin-bottom: 4px; }
        .dash-sub { color: var(--text-muted); font-size: 0.875rem; }
        .dash-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .grid-wrapper { width: 100%; }
      `}</style>
    </div>
  );
}
