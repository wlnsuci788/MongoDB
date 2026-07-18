const mongoose = require('mongoose');

const parkingAreaSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    totalSlots: { type: Number, required: true },
    description: { type: String },
  },
  {
    timestamps: true,
  }
);

const ParkingArea = mongoose.model('ParkingArea', parkingAreaSchema);
module.exports = ParkingArea;
