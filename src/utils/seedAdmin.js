/**
 * Run once to create your admin account:
 *   node src/utils/seedAdmin.js
 */
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const Admin    = require('../models/Admin');

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await Admin.findOne({ email: 'admin@restaurant.com' });
  if (existing) {
    console.log('Admin already exists');
    process.exit(0);
  }

  await Admin.create({
    email:    'admin@restaurant.com',
    password: 'admin123456',   // ← change this immediately after first login
  });

  console.log('Admin created: admin@restaurant.com / admin123456');
  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
