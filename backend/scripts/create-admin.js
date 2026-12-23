import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const email = 'admin@campushire.com';
const password = 'rama123';

if (!password) {
  console.error('Set ADMIN_PASSWORD before running this script.');
  process.exitCode = 1;
} else {
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const admin = await prisma.user.create({
      data: {
        name: 'CampusHire Admin',
        email,
        passwordHash,
        role: 'ADMIN',
      },
      select: { id: true, name: true, email: true, role: true },
    });

    console.log('Admin created:', admin);
  } catch (error) {
    if (error.code === 'P2002') {
      console.error(`A user with ${email} already exists. No changes were made.`);
      process.exitCode = 1;
    } else {
      console.error('Failed to create admin:', error);
      process.exitCode = 1;
    }
  }
}

await prisma.$disconnect();
