const express = require('express');
const router = express.Router();
const {
  getReservations,
  createReservation,
  updateReservation,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(protect, admin, getReservations).post(protect, createReservation);
router.route('/:id').put(protect, admin, updateReservation).delete(protect, admin, deleteReservation);

module.exports = router;
