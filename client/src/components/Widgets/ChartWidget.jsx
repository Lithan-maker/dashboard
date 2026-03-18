import React from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LabelList, Cell
} from 'recharts';

export default function ChartWidget({ data = [], type, config = {} }) {
  const color = config.chartColor || '#4f6ef7';
  const showLabel = config.showDataLabel;

  if (!data || data.length === 0) {
    return <div className="widget-no-data">No data available</div>;
  }

  const tooltipStyle = {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text-primary)',
    fontSize: '0.8rem'
  };

  const commonProps = {
    data,
    margin: { top: 10, right: 10, left: -10, bottom: 10 }
  };

  const axisStyle = { fill: 'var(--text-muted)', fontSize: 11 };
  const gridStyle = { stroke: 'var(--border-subtle)' };

  if (type === 'bar') return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
        <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--accent-light)' }} />
        <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: 'var(--text-secondary)' }} />}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  if (type === 'line') return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart {...commonProps}>
        <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
        <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={{ fill: color, r: 4 }} activeDot={{ r: 6 }}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: 'var(--text-secondary)' }} />}
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );

  if (type === 'area') return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart {...commonProps}>
        <defs>
          <linearGradient id={`areaGrad-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={color} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
        <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2}
          fill={`url(#areaGrad-${color.replace('#','')})`}>
          {showLabel && <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: 'var(--text-secondary)' }} />}
        </Area>
      </AreaChart>
    </ResponsiveContainer>
  );

  if (type === 'scatter') return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
        <XAxis dataKey="label" type="category" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis dataKey="value" tick={axisStyle} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Scatter data={data} fill={color} />
      </ScatterChart>
    </ResponsiveContainer>
  );

  return null;
}
