const express = require('express');
const router = express.Router();
const { getParkingLogs } = require('../controllers/parkingLogController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, admin, getParkingLogs);

module.exports = router;
