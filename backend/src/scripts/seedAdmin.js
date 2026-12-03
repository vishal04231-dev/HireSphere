import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { ensureAdminSeeded } from '../services/seedAdmin.service.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();
    await ensureAdminSeeded({ resetPassword: true });
  } catch (error) {
    console.error('Failed to seed admin:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
