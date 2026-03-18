const Order = require('../models/Order');

// Get all orders with optional date filter
exports.getOrders = async (req, res) => {
  try {
    const { dateFilter } = req.query;
    let query = {};

    const now = new Date();
    if (dateFilter === 'today') {
      const start = new Date(now.setHours(0, 0, 0, 0));
      query.createdAt = { $gte: start };
    } else if (dateFilter === 'last7') {
      const d = new Date(); d.setDate(d.getDate() - 7);
      query.createdAt = { $gte: d };
    } else if (dateFilter === 'last30') {
      const d = new Date(); d.setDate(d.getDate() - 30);
      query.createdAt = { $gte: d };
    } else if (dateFilter === 'last90') {
      const d = new Date(); d.setDate(d.getDate() - 90);
      query.createdAt = { $gte: d };
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Create order
exports.createOrder = async (req, res) => {
  try {
    const data = req.body;
    data.totalAmount = data.quantity * data.unitPrice;
    const order = new Order(data);
    await order.save();
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Update order
exports.updateOrder = async (req, res) => {
  try {
    const data = req.body;
    data.totalAmount = data.quantity * data.unitPrice;
    const order = await Order.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Delete order
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get aggregated data for dashboard widgets
exports.getAggregatedData = async (req, res) => {
  try {
    const { field, aggregation, dateFilter } = req.query;
    let matchQuery = {};

    const now = new Date();
    if (dateFilter === 'today') {
      const start = new Date(now.setHours(0, 0, 0, 0));
      matchQuery.createdAt = { $gte: start };
    } else if (dateFilter === 'last7') {
      const d = new Date(); d.setDate(d.getDate() - 7);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last30') {
      const d = new Date(); d.setDate(d.getDate() - 30);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last90') {
      const d = new Date(); d.setDate(d.getDate() - 90);
      matchQuery.createdAt = { $gte: d };
    }

    const numericFields = ['quantity', 'unitPrice', 'totalAmount'];
    const isNumeric = numericFields.includes(field);

    let result;
    if (aggregation === 'count') {
      result = await Order.countDocuments(matchQuery);
    } else if (aggregation === 'sum' && isNumeric) {
      const agg = await Order.aggregate([
        { $match: matchQuery },
        { $group: { _id: null, total: { $sum: `$${field}` } } }
      ]);
      result = agg[0]?.total || 0;
    } else if (aggregation === 'average' && isNumeric) {
      const agg = await Order.aggregate([
        { $match: matchQuery },
        { $group: { _id: null, avg: { $avg: `$${field}` } } }
      ]);
      result = agg[0]?.avg || 0;
    } else {
      result = await Order.countDocuments(matchQuery);
    }

    res.json({ success: true, value: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get chart data
exports.getChartData = async (req, res) => {
  try {
    const { xAxis, yAxis, chartType, dateFilter } = req.query;
    let matchQuery = {};

    const now = new Date();
    if (dateFilter === 'today') {
      const start = new Date(now.setHours(0, 0, 0, 0));
      matchQuery.createdAt = { $gte: start };
    } else if (dateFilter === 'last7') {
      const d = new Date(); d.setDate(d.getDate() - 7);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last30') {
      const d = new Date(); d.setDate(d.getDate() - 30);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last90') {
      const d = new Date(); d.setDate(d.getDate() - 90);
      matchQuery.createdAt = { $gte: d };
    }

    const numericFields = ['quantity', 'unitPrice', 'totalAmount'];
    const yIsNumeric = numericFields.includes(yAxis);

    let pipeline = [
      { $match: matchQuery },
      {
        $group: {
          _id: `$${xAxis}`,
          value: yIsNumeric ? { $sum: `$${yAxis}` } : { $count: {} }
        }
      },
      { $sort: { _id: 1 } }
    ];

    const data = await Order.aggregate(pipeline);
    const formatted = data.map(d => ({ label: d._id || 'Unknown', value: d.value }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get pie chart data
exports.getPieData = async (req, res) => {
  try {
    const { field, dateFilter } = req.query;
    let matchQuery = {};

    const now = new Date();
    if (dateFilter === 'today') {
      const start = new Date(now.setHours(0, 0, 0, 0));
      matchQuery.createdAt = { $gte: start };
    } else if (dateFilter === 'last7') {
      const d = new Date(); d.setDate(d.getDate() - 7);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last30') {
      const d = new Date(); d.setDate(d.getDate() - 30);
      matchQuery.createdAt = { $gte: d };
    } else if (dateFilter === 'last90') {
      const d = new Date(); d.setDate(d.getDate() - 90);
      matchQuery.createdAt = { $gte: d };
    }

    const data = await Order.aggregate([
      { $match: matchQuery },
      { $group: { _id: `$${field}`, value: { $sum: 1 } } },
      { $sort: { value: -1 } }
    ]);

    const formatted = data.map(d => ({ label: d._id || 'Unknown', value: d.value }));
    res.json({ success: true, data: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
