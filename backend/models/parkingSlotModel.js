const mongoose = require('mongoose');

const parkingSlotSchema = mongoose.Schema(
  {
    areaId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingArea', required: true },
    slotNumber: { type: String, required: true },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Occupied', 'Maintenance'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);
module.exports = ParkingSlot;
