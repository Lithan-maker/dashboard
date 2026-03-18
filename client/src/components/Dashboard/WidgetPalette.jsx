import React, { useState } from 'react';

const WIDGET_GROUPS = [
  {
    label: 'Charts',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    items: [
      { type: 'bar', label: 'Bar Chart', icon: '▐' },
      { type: 'line', label: 'Line Chart', icon: '↗' },
      { type: 'pie', label: 'Pie Chart', icon: '◔' },
      { type: 'area', label: 'Area Chart', icon: '◣' },
      { type: 'scatter', label: 'Scatter Plot', icon: '⁞' },
    ]
  },
  {
    label: 'Tables',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/></svg>,
    items: [
      { type: 'table', label: 'Table', icon: '≡' },
    ]
  },
  {
    label: 'KPIs',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>,
    items: [
      { type: 'kpi', label: 'KPI Value', icon: '#' },
    ]
  },
];

export default function WidgetPalette({ onAddWidget }) {
  const [expanded, setExpanded] = useState({ Charts: true, Tables: true, KPIs: true });

  const toggle = (label) => setExpanded(prev => ({ ...prev, [label]: !prev[label] }));

  const handleDragStart = (e, type) => {
    e.dataTransfer.setData('widgetType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="widget-palette">
      <div className="palette-header">
        <span className="palette-title">Widgets</span>
        <span className="palette-hint">Drag or click to add</span>
      </div>
      <div className="palette-body">
        {WIDGET_GROUPS.map(group => (
          <div key={group.label} className="palette-group">
            <button className="group-toggle" onClick={() => toggle(group.label)}>
              <span className="group-icon">{group.icon}</span>
              <span className="group-label">{group.label}</span>
              <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                style={{ marginLeft:'auto', transform: expanded[group.label] ? 'rotate(180deg)' : 'rotate(0)', transition:'transform 0.2s' }}
              >
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            {expanded[group.label] && (
              <div className="group-items">
                {group.items.map(item => (
                  <div
                    key={item.type}
                    className="palette-item"
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.type)}
                    onClick={() => onAddWidget(item.type)}
                    title={`Add ${item.label}`}
                  >
                    <span className="item-icon">{item.icon}</span>
                    <span className="item-label">{item.label}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft:'auto', opacity:0.4 }}>
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        .widget-palette {
          width: 220px; flex-shrink: 0;
          background: var(--bg-secondary); border: 1px solid var(--border);
          border-radius: var(--radius-lg); overflow: hidden;
          display: flex; flex-direction: column; height: fit-content;
          position: sticky; top: 84px;
        }
        .palette-header {
          padding: 14px 16px; border-bottom: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 2px;
        }
        .palette-title { font-family: var(--font-display); font-size: 0.875rem; font-weight: 600; }
        .palette-hint { font-size: 0.75rem; color: var(--text-muted); }
        .palette-body { padding: 8px; display: flex; flex-direction: column; gap: 4px; }
        .palette-group { display: flex; flex-direction: column; }
        .group-toggle {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: var(--radius-sm);
          border: none; background: none; color: var(--text-secondary);
          cursor: pointer; font-size: 0.8125rem; font-weight: 600;
          width: 100%; text-align: left; transition: all var(--transition);
        }
        .group-toggle:hover { background: var(--bg-card); color: var(--text-primary); }
        .group-icon { display: flex; align-items: center; }
        .group-items { padding: 4px 0 4px 8px; display: flex; flex-direction: column; gap: 2px; }
        .palette-item {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: var(--radius-sm);
          border: 1px solid transparent; background: transparent;
          cursor: grab; font-size: 0.8125rem; color: var(--text-secondary);
          transition: all var(--transition); user-select: none;
        }
        .palette-item:hover {
          background: var(--accent-light); border-color: rgba(79,110,247,0.2);
          color: var(--accent);
        }
        .palette-item:active { cursor: grabbing; }
        .item-icon {
          width: 22px; height: 22px; background: var(--bg-elevated);
          border: 1px solid var(--border); border-radius: 4px;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.7rem; flex-shrink: 0;
        }
        .item-label { flex: 1; }
      `}</style>
    </div>
  );
}
