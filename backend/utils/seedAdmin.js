const bcrypt = require('bcryptjs');
const User = require('../models/userModel');

const createDefaultAdmin = async () => {
  const adminEmail = 'admin@example.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await User.create({
      name: 'Admin Default',
      email: adminEmail,
      password: hashedPassword,
      phone: '081234567890',
      role: 'admin',
    });
    console.log('Default admin user created: admin@example.com / admin123');
  } else {
    console.log('Default admin user already exists');
  }
};

module.exports = createDefaultAdmin;
