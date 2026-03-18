const mongoose = require('mongoose');

const widgetSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    required: true,
    enum: ['bar', 'line', 'pie', 'area', 'scatter', 'table', 'kpi']
  },
  title: { type: String, default: 'Untitled' },
  description: { type: String, default: '' },

  // Grid position
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  w: { type: Number, default: 4 },
  h: { type: Number, default: 4 },

  // Config per widget type
  config: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

const dashboardSchema = new mongoose.Schema({
  name: { type: String, default: 'My Dashboard' },
  widgets: [widgetSchema],
  dateFilter: { type: String, default: 'all' }
}, { timestamps: true });

module.exports = mongoose.model('Dashboard', dashboardSchema);
