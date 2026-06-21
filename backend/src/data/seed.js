/**
 * Seed script: `npm run seed`
 * - With MONGODB_URI set: creates the demo user + bank in MongoDB (idempotent).
 * - Without it: the server auto-seeds the in-memory store on boot, so this is a no-op.
 */
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User, Bank, Transaction } from '../models/index.js';

async function run() {
  if (!env.mongoUri) {
    console.log('No MONGODB_URI set. The server auto-seeds the in-memory demo store on boot.');
    console.log('Demo login: demo@fintechnexus.app / demo1234');
    return;
  }

  await connectDB();
  const email = 'demo@fintechnexus.app';
  let user = await User.findOne({ email });
  if (!user) {
    const password = await bcrypt.hash('demo1234', 10);
    user = await User.create({
      name: 'Demo User',
      email,
      password,
      mobile: '+1 415 555 0142',
      address: 'San Francisco, CA',
      upiId: 'demo@nexus',
      metamaskId: '0xA1b2C3d4E5f6789012345678901234567890aBcD',
      kyc: true,
    });
    console.log('Created demo user.');
  }

  const bank = await Bank.findOne({ user: user._id });
  if (!bank) {
    await Bank.create({
      user: user._id,
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001234',
      accountHolder: 'Demo User',
      accountNumberMasked: '•••• •••• 4291',
      accountType: 'Savings',
      amount: 18420.75,
      upiId: 'demo@nexus',
      linked: true,
    });
    console.log('Created demo bank account.');
  }

  const count = await Transaction.countDocuments({ userId: user._id });
  if (count === 0) {
    await Transaction.insertMany(
      [
        ['credit', 9500, 'Salary', 'Monthly salary credit', 1],
        ['debit', 1200.5, 'Groceries', 'Whole Foods Market', 3],
        ['debit', 1499, 'Investment', 'BTC recurring buy', 7],
        ['debit', 2400, 'Travel', 'Flight to NYC', 14],
        ['credit', 1800, 'Investment', 'Dividend payout', 21],
      ].map(([transactionType, amount, category, description, daysAgo]) => ({
        userId: user._id,
        amount,
        currency: 'USD',
        category,
        description,
        transactionType,
        timestamp: new Date(Date.now() - daysAgo * 86400000),
      }))
    );
    console.log('Inserted demo transactions.');
  }

  console.log('Seed complete. Demo login: demo@fintechnexus.app / demo1234');
  await mongoose.connection.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
