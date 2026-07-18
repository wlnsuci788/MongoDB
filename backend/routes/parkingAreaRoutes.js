const express = require('express');
const router = express.Router();
const {
  getParkingAreas,
  createParkingArea,
  updateParkingArea,
  deleteParkingArea,
} = require('../controllers/parkingAreaController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, admin, getParkingAreas).post(protect, admin, createParkingArea);
router.route('/:id').put(protect, admin, updateParkingArea).delete(protect, admin, deleteParkingArea);

module.exports = router;
