import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4f6ef7','#34c47c','#f5a623','#f05252','#60b0ff','#a78bfa','#fb923c','#22d3ee'];

export default function PieWidget({ data = [], config = {} }) {
  const showLegend = config.showLegend !== false;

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

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          cx="50%"
          cy="50%"
          outerRadius="70%"
          innerRadius="35%"
          paddingAngle={2}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value, name) => [value, name]}
        />
        {showLegend && (
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}
          />
        )}
      </PieChart>
    </ResponsiveContainer>
  );
}
