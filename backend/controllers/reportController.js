const asyncHandler = require('express-async-handler');
const Reservation = require('../models/reservationModel');

const getDailyReport = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const reservations = await Reservation.find({
    bookingDate: { $gte: today },
  });

  res.json({ totalReservations: reservations.length, totalRevenue: 0 });
});

const getMonthlyReport = asyncHandler(async (req, res) => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);

  const reservations = await Reservation.find({
    bookingDate: { $gte: firstDay },
  });

  res.json({ totalReservations: reservations.length, totalRevenue: 0 });
});

const getYearlyReport = asyncHandler(async (req, res) => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), 0, 1);

  const reservations = await Reservation.find({
    bookingDate: { $gte: firstDay },
  });

  res.json({ totalReservations: reservations.length, totalRevenue: 0 });
});

module.exports = { getDailyReport, getMonthlyReport, getYearlyReport };
