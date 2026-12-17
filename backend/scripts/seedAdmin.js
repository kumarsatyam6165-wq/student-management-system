const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

/**
 * Creates or promotes an admin account safely from CLI.
 * Usage: node scripts/seedAdmin.js <email> <password> [name]
 */
const seedAdmin = async () => {
  const [, , emailArg, passwordArg, nameArg] = process.argv;
  const email = (emailArg || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = passwordArg || process.env.ADMIN_PASSWORD || '';
  const name = (nameArg || process.env.ADMIN_NAME || 'System Admin').trim();

  if (!email || !password || password.length < 6) {
    console.error(
      'Usage: node scripts/seedAdmin.js <email> <password(min 6 chars)> [name]'
    );
    process.exit(1);
  }

  await connectDB();

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.name = name;
    existing.password = hashedPassword;
    await existing.save();
    console.log(`Updated existing user "${email}" to admin role.`);
  } else {
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    });
    console.log(`Created new admin user "${email}".`);
  }

  await mongoose.connection.close();
};

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err.message);
  process.exit(1);
});
