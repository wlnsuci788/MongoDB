const asyncHandler = require('express-async-handler');
const ParkingArea = require('../models/parkingAreaModel');

const getParkingAreas = asyncHandler(async (req, res) => {
  const areas = await ParkingArea.find();
  res.json(areas);
});

const createParkingArea = asyncHandler(async (req, res) => {
  const { name, location, totalSlots, description } = req.body;

  if (!name || !location || !totalSlots) {
    res.status(400);
    throw new Error('Missing required fields');
  }

  const area = await ParkingArea.create({
    name,
    location,
    totalSlots,
    description,
  });
  res.status(201).json(area);
});

const updateParkingArea = asyncHandler(async (req, res) => {
  const area = await ParkingArea.findById(req.params.id);
  if (!area) {
    res.status(404);
    throw new Error('Parking area not found');
  }

  area.name = req.body.name || area.name;
  area.location = req.body.location || area.location;
  area.totalSlots = req.body.totalSlots || area.totalSlots;
  area.description = req.body.description || area.description;

  const updatedArea = await area.save();
  res.json(updatedArea);
});

const deleteParkingArea = asyncHandler(async (req, res) => {
  const area = await ParkingArea.findById(req.params.id);
  if (!area) {
    res.status(404);
    throw new Error('Parking area not found');
  }
  await area.remove();
  res.json({ message: 'Parking area deleted' });
});

module.exports = {
  getParkingAreas,
  createParkingArea,
  updateParkingArea,
  deleteParkingArea,
};
