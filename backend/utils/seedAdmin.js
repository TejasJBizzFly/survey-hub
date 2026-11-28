import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';

await connectDB();
const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
const existing = await User.findOne({ email });
if (!existing) {
  await User.create({
    name: process.env.ADMIN_NAME || 'Platform Admin',
    email,
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12),
    role: 'admin'
  });
  console.log(`Created admin ${email}`);
} else {
  console.log(`Admin already exists: ${email}`);
}
await disconnectDB();
