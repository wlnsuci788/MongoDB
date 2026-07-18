const asyncHandler = require('express-async-handler');
const ParkingLog = require('../models/parkingLogModel');

const getParkingLogs = asyncHandler(async (req, res) => {
  const logs = await ParkingLog.find().populate('reservationId');
  res.json(logs);
});

module.exports = { getParkingLogs };
