const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthlyReport,
  getYearlyReport,
} = require('../controllers/reportController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/daily', protect, admin, getDailyReport);
router.get('/monthly', protect, admin, getMonthlyReport);
router.get('/yearly', protect, admin, getYearlyReport);

module.exports = router;
