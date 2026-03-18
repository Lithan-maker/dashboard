const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboardController');

router.get('/', ctrl.getDashboard);
router.post('/', ctrl.saveDashboard);

module.exports = router;
