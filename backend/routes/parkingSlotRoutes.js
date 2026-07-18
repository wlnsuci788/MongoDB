const express = require('express');
const router = express.Router();
const {
  getParkingSlots,
  createParkingSlot,
  updateParkingSlot,
  deleteParkingSlot,
} = require('../controllers/parkingSlotController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, admin, getParkingSlots).post(protect, admin, createParkingSlot);
router.route('/:id').put(protect, admin, updateParkingSlot).delete(protect, admin, deleteParkingSlot);

module.exports = router;
