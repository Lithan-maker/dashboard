const Dashboard = require('../models/Dashboard');

exports.getDashboard = async (req, res) => {
  try {
    let dashboard = await Dashboard.findOne();
    if (!dashboard) {
      dashboard = await Dashboard.create({ widgets: [] });
    }
    res.json({ success: true, data: dashboard });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.saveDashboard = async (req, res) => {
  try {
    const { widgets, dateFilter } = req.body;
    let dashboard = await Dashboard.findOne();
    if (!dashboard) {
      dashboard = await Dashboard.create({ widgets, dateFilter });
    } else {
      dashboard.widgets = widgets;
      if (dateFilter) dashboard.dateFilter = dateFilter;
      await dashboard.save();
    }
    res.json({ success: true, data: dashboard });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
