import React, { useCallback, useRef } from 'react';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import WidgetRenderer from '../Widgets/WidgetRenderer';
import './DashboardCanvas.css';

const COLS = 12;
const ROW_HEIGHT = 60;

function useContainerWidth() {
  const [width, setWidth] = React.useState(800);
  const ref = useRef(null);

  React.useEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver(entries => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    obs.observe(ref.current);
    setWidth(ref.current.offsetWidth);
    return () => obs.disconnect();
  }, []);

  return [ref, width];
}

export default function DashboardCanvas({
  widgets = [],
  dateFilter,
  readOnly,
  onLayoutChange,
  onWidgetSelect,
  selectedWidget,
  onWidgetDelete,
  onDrop,
  dragType,
  setDragType
}) {
  const [containerRef, containerWidth] = useContainerWidth();

  const layout = widgets.map(w => ({
    i: w.id,
    x: w.x ?? 0,
    y: w.y ?? Infinity,
    w: w.w ?? 4,
    h: w.h ?? 4,
    minW: 1, minH: 1
  }));

  const handleDragOver = (e) => {
    if (dragType) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('widgetType') || dragType;
    if (type && onDrop) { onDrop(type); }
    if (setDragType) setDragType(null);
  };

  return (
    <div
      className={`canvas-wrapper ${dragType ? 'drag-active' : ''}`}
      ref={containerRef}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {widgets.length === 0 && !readOnly && (
        <div className="canvas-empty">
          <div className="canvas-empty-inner">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            <p>Drag widgets here to build your dashboard</p>
          </div>
        </div>
      )}

      <GridLayout
        className="layout"
        layout={layout}
        cols={COLS}
        rowHeight={ROW_HEIGHT}
        width={containerWidth}
        isDraggable={!readOnly}
        isResizable={!readOnly}
        onLayoutChange={onLayoutChange}
        margin={[12, 12]}
        containerPadding={[16, 16]}
        useCSSTransforms
      >
        {widgets.map(widget => (
          <div
            key={widget.id}
            className={`widget-cell ${selectedWidget === widget.id ? 'selected' : ''}`}
            onClick={() => !readOnly && onWidgetSelect && onWidgetSelect(widget.id)}
          >
            <WidgetRenderer
              widget={widget}
              dateFilter={dateFilter}
              readOnly={readOnly}
              isSelected={selectedWidget === widget.id}
              onDelete={onWidgetDelete}
              onSettings={!readOnly ? () => onWidgetSelect && onWidgetSelect(widget.id) : null}
            />
          </div>
        ))}
      </GridLayout>
    </div>
  );
}
