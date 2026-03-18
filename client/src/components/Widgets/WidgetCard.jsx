import React, { useState } from 'react';
import { KPIWidget, ChartWidget, PieWidget, TableWidget } from './WidgetRenderer';

export default function WidgetCard({ widget, dateFilter, onSettings, onDelete, isConfigMode }) {
  const [hover, setHover] = useState(false);

  const renderContent = () => {
    switch (widget.type) {
      case 'kpi': return <KPIWidget config={widget.config || {}} dateFilter={dateFilter} />;
      case 'bar':
      case 'line':
      case 'area':
      case 'scatter': return <ChartWidget type={widget.type} config={widget.config || {}} dateFilter={dateFilter} />;
      case 'pie': return <PieWidget config={widget.config || {}} dateFilter={dateFilter} />;
      case 'table': return <TableWidget config={widget.config || {}} dateFilter={dateFilter} />;
      default: return null;
    }
  };

  return (
    <div
      className={`widget-card ${hover ? 'hovered' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ height: '100%', position: 'relative', display: 'flex', flexDirection: 'column' }}
    >
      {/* Header */}
      <div className="widget-header">
        <div className="widget-title-area">
          <span className="widget-title">{widget.title || 'Untitled'}</span>
          {widget.description && <span className="widget-desc">{widget.description}</span>}
        </div>
        {isConfigMode && hover && (
          <div className="widget-actions">
            <button className="widget-action-btn" onClick={(e) => { e.stopPropagation(); onSettings(widget); }} title="Settings">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
            </button>
            <button className="widget-action-btn delete" onClick={(e) => { e.stopPropagation(); onDelete(widget.id); }} title="Delete">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="widget-content">
        {renderContent()}
      </div>

      <style>{`
        .widget-card {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: box-shadow var(--transition), border-color var(--transition);
        }
        .widget-card.hovered { box-shadow: var(--shadow); }
        .widget-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          padding: 12px 16px 8px; gap: 8px; min-height: 40px;
        }
        .widget-title-area { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
        .widget-title {
          font-family: var(--font-display); font-size: 0.875rem; font-weight: 600;
          color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .widget-desc {
          font-size: 0.75rem; color: var(--text-muted);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .widget-actions { display: flex; gap: 4px; flex-shrink: 0; }
        .widget-action-btn {
          width: 28px; height: 28px; border-radius: var(--radius-sm);
          border: 1px solid var(--border); background: var(--bg-elevated);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all var(--transition); color: var(--text-secondary);
        }
        .widget-action-btn:hover { background: var(--accent-light); border-color: var(--accent); color: var(--accent); }
        .widget-action-btn.delete:hover { background: var(--danger-light); border-color: var(--danger); color: var(--danger); }
        .widget-content { flex: 1; padding: 0 12px 12px; overflow: hidden; min-height: 0; }
      `}</style>
    </div>
  );
}
