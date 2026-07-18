const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-parking';
  try {
    console.log(`Mencoba menghubungkan ke MongoDB di: ${uri}...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000, // Timeout dalam 3 detik agar cepat fallback
    });
    console.log(`MongoDB terhubung: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Gagal terhubung ke MongoDB lokal (${error.message}).\nMemulai MongoDB Memory Server sebagai fallback...`);
    try {
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      const conn = await mongoose.connect(mongoUri);
      console.log(`MongoDB Memory Server aktif di: ${mongoUri}`);
    } catch (memError) {
      console.error(`Gagal memulai MongoDB Memory Server: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
