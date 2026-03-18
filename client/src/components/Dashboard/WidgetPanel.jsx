import React, { useState } from 'react';
import './WidgetPanel.css';

const WIDGET_GROUPS = [
  {
    label: 'Charts',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    items: [
      { type: 'bar',     label: 'Bar Chart',    icon: '▊' },
      { type: 'line',    label: 'Line Chart',   icon: '↗' },
      { type: 'pie',     label: 'Pie Chart',    icon: '◔' },
      { type: 'area',    label: 'Area Chart',   icon: '▲' },
      { type: 'scatter', label: 'Scatter Plot', icon: '⠿' }
    ]
  },
  {
    label: 'Tables',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2v-4M9 21H5a2 2 0 01-2-2v-4m0 0h18"/></svg>,
    items: [
      { type: 'table', label: 'Table', icon: '⊞' }
    ]
  },
  {
    label: 'KPIs',
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>,
    items: [
      { type: 'kpi', label: 'KPI Value', icon: '#' }
    ]
  }
];

export default function WidgetPanel({ onDragStart, onAdd }) {
  const [expanded, setExpanded] = useState({ Charts: true, Tables: true, KPIs: true });
  const toggle = (label) => setExpanded(prev => ({ ...prev, [label]: !prev[label] }));

  return (
    <div className="widget-panel">
      <div className="panel-header">
        <span>Widgets</span>
        <span className="panel-subhead">Drag or click + to add</span>
      </div>

      {WIDGET_GROUPS.map(group => (
        <div key={group.label} className="widget-group">
          <button className="group-toggle" onClick={() => toggle(group.label)}>
            <span className="group-icon">{group.icon}</span>
            <span>{group.label}</span>
            <svg
              className={`chevron ${expanded[group.label] ? 'open' : ''}`}
              width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            >
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>

          {expanded[group.label] && (
            <div className="group-items">
              {group.items.map(item => (
                <div
                  key={item.type}
                  className="widget-item"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('widgetType', item.type);
                    onDragStart && onDragStart(item.type);
                  }}
                  onDragEnd={() => onDragStart && onDragStart(null)}
                >
                  <span className="widget-item-icon">{item.icon}</span>
                  <span className="widget-item-label">{item.label}</span>
                  <button
                    className="widget-add-btn"
                    title={`Add ${item.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAdd && onAdd(item.type);
                    }}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <div className="panel-hint">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        Click + or drag onto canvas
      </div>
    </div>
  );
}
