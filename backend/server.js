const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const createDefaultAdmin = require('./utils/seedAdmin');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const parkingAreaRoutes = require('./routes/parkingAreaRoutes');
const parkingSlotRoutes = require('./routes/parkingSlotRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const parkingLogRoutes = require('./routes/parkingLogRoutes');
const reportRoutes = require('./routes/reportRoutes');

dotenv.config({ path: path.resolve(__dirname, '.env') });
connectDB().then(() => {
  createDefaultAdmin();
});

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/parking-areas', parkingAreaRoutes);
app.use('/api/parking-slots', parkingSlotRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/parking-logs', parkingLogRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
