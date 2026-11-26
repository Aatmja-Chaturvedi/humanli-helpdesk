import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Protected admin provisioning script.
 * Reads admin credentials strictly from environment variables.
 * Usage: npm run seed:admin
 */
const seedAdmin = async () => {
  const name = process.env.SEED_ADMIN_NAME?.trim();
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!name || !email || !password) {
    console.error(
      'Missing SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, or SEED_ADMIN_PASSWORD in environment variables.'
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`Admin account already exists for ${email}. No changes made.`);
      } else {
        existingUser.role = 'admin';
        await existingUser.save();
        console.log(`Existing account ${email} promoted to admin.`);
      }
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
      });
      console.log(`Admin account created successfully for ${email}.`);
    }
  } catch (error) {
    console.error('Failed to seed admin account:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();
