const mongoose = require('mongoose');

const parkingLogSchema = mongoose.Schema(
  {
    reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
    duration: { type: Number, required: true },
    totalFee: { type: Number, required: true },
  },
  {
    timestamps: true,
  }
);

const ParkingLog = mongoose.model('ParkingLog', parkingLogSchema);
module.exports = ParkingLog;
