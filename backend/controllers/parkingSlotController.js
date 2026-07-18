const asyncHandler = require('express-async-handler');
const ParkingSlot = require('../models/parkingSlotModel');

const getParkingSlots = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.areaId) filter.areaId = req.query.areaId;
  if (req.query.status) filter.status = req.query.status;
  const slots = await ParkingSlot.find(filter).populate('areaId', 'name location');
  res.json(slots);
});

const createParkingSlot = asyncHandler(async (req, res) => {
  const { areaId, slotNumber, status } = req.body;
  if (!areaId || !slotNumber) {
    res.status(400);
    throw new Error('Missing required fields');
  }
  const slot = await ParkingSlot.create({ areaId, slotNumber, status });
  res.status(201).json(slot);
});

const updateParkingSlot = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);
  if (!slot) {
    res.status(404);
    throw new Error('Slot not found');
  }
  slot.areaId = req.body.areaId || slot.areaId;
  slot.slotNumber = req.body.slotNumber || slot.slotNumber;
  slot.status = req.body.status || slot.status;
  const updatedSlot = await slot.save();
  res.json(updatedSlot);
});

const deleteParkingSlot = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.id);
  if (!slot) {
    res.status(404);
    throw new Error('Slot not found');
  }
  await slot.remove();
  res.json({ message: 'Slot deleted' });
});

module.exports = { getParkingSlots, createParkingSlot, updateParkingSlot, deleteParkingSlot };
