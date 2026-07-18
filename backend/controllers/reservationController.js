const asyncHandler = require('express-async-handler');
const Reservation = require('../models/reservationModel');
const ParkingSlot = require('../models/parkingSlotModel');

const calculateFee = (checkIn, checkOut) => {
  const durationHours = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60));
  if (durationHours <= 2) return 5000;
  return 5000 + (durationHours - 2) * 2000;
};

const getReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find()
    .populate('userId', 'name email')
    .populate('slotId', 'slotNumber');
  res.json(reservations);
});

const createReservation = asyncHandler(async (req, res) => {
  const { userId, slotId, vehicleNumber, bookingDate } = req.body;
  if (!userId || !slotId || !vehicleNumber || !bookingDate) {
    res.status(400);
    throw new Error('Missing required fields');
  }

  const slot = await ParkingSlot.findById(slotId);
  if (!slot || slot.status !== 'Available') {
    res.status(400);
    throw new Error('Slot not available');
  }

  const activeReservation = await Reservation.findOne({ vehicleNumber, status: { $in: ['Booked', 'Active'] } });
  if (activeReservation) {
    res.status(400);
    throw new Error('Vehicle already has active reservation');
  }

  const reservation = await Reservation.create({
    userId,
    slotId,
    vehicleNumber,
    bookingDate,
    status: 'Booked',
  });

  slot.status = 'Reserved';
  await slot.save();

  res.status(201).json(reservation);
});

const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    res.status(404);
    throw new Error('Reservation not found');
  }

  const { status, checkIn, checkOut } = req.body;
  reservation.status = status || reservation.status;
  reservation.checkIn = checkIn || reservation.checkIn;
  reservation.checkOut = checkOut || reservation.checkOut;

  if (status === 'Active' && reservation.slotId) {
    const slot = await ParkingSlot.findById(reservation.slotId);
    slot.status = 'Occupied';
    await slot.save();
  }

  if (status === 'Completed' && reservation.checkIn && reservation.checkOut) {
    const slot = await ParkingSlot.findById(reservation.slotId);
    slot.status = 'Available';
    await slot.save();
  }

  const updatedReservation = await reservation.save();
  res.json(updatedReservation);
});

const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    res.status(404);
    throw new Error('Reservation not found');
  }
  const slot = await ParkingSlot.findById(reservation.slotId);
  if (slot && ['Reserved', 'Occupied'].includes(slot.status)) {
    slot.status = 'Available';
    await slot.save();
  }
  await reservation.remove();
  res.json({ message: 'Reservation deleted' });
});

module.exports = {
  getReservations,
  createReservation,
  updateReservation,
  deleteReservation,
  calculateFee,
};
