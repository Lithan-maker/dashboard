const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');

// ⚠️ Specific routes MUST come before /:id param routes
router.get('/aggregated', ctrl.getAggregatedData);
router.get('/chart-data', ctrl.getChartData);
router.get('/pie-data', ctrl.getPieData);

router.get('/', ctrl.getOrders);
router.post('/', ctrl.createOrder);
router.put('/:id', ctrl.updateOrder);
router.delete('/:id', ctrl.deleteOrder);

module.exports = router;
