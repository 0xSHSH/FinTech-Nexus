import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

/**
 * In-memory demo store.
 * This is the canonical persistence layer in DEMO mode (no MongoDB required).
 * Seeded with a realistic demo user so recruiters can log in instantly.
 */
const db = {
  users: [],
  transactions: [],
  banks: [],
  transfers: [],
  requests: [],
};

export const newId = () => crypto.randomBytes(12).toString('hex');
const now = () => new Date();

const CATEGORIES = [
  'Salary', 'Groceries', 'Entertainment', 'Utilities', 'Healthcare',
  'Travel', 'Dining', 'Education', 'Investment', 'Miscellaneous',
];

function seedTransactionsFor(userId) {
  const samples = [
    ['credit', 9500, 'Salary', 'Monthly salary credit', 1],
    ['debit', 1200.5, 'Groceries', 'Whole Foods Market', 3],
    ['debit', 65, 'Dining', 'Blue Bottle Coffee', 4],
    ['debit', 320, 'Utilities', 'Electricity bill', 6],
    ['debit', 1499, 'Investment', 'BTC recurring buy', 7],
    ['credit', 450, 'Miscellaneous', 'Refund — Amazon', 9],
    ['debit', 89.99, 'Entertainment', 'Netflix + Spotify', 11],
    ['debit', 2400, 'Travel', 'Flight to NYC', 14],
    ['debit', 210, 'Healthcare', 'Pharmacy', 18],
    ['credit', 1800, 'Investment', 'Dividend payout', 21],
  ];
  return samples.map(([type, amount, category, description, daysAgo]) => ({
    _id: newId(),
    userId,
    amount,
    currency: 'USD',
    category,
    description,
    transactionType: type,
    timestamp: new Date(Date.now() - daysAgo * 86400000),
    createdAt: new Date(Date.now() - daysAgo * 86400000),
    updatedAt: new Date(Date.now() - daysAgo * 86400000),
  }));
}

export async function seedDemo() {
  if (db.users.length) return;

  const passwordHash = await bcrypt.hash('demo1234', 10);
  const userId = newId();

  db.users.push({
    _id: userId,
    name: 'Demo User',
    email: 'demo@fintechnexus.app',
    password: passwordHash,
    preferredCurrency: 'USD',
    mobile: '+1 415 555 0142',
    address: 'San Francisco, CA',
    upiId: 'demo@nexus',
    metamaskId: '0xA1b2C3d4E5f6789012345678901234567890aBcD',
    kyc: true,
    createdAt: now(),
    updatedAt: now(),
  });

  db.banks.push({
    _id: newId(),
    user: userId,
    bankName: 'HDFC Bank',
    ifscCode: 'HDFC0001234',
    accountHolder: 'Demo User',
    accountNumberMasked: '•••• •••• 4291',
    accountType: 'Savings',
    amount: 18420.75,
    upiId: 'demo@nexus',
    linked: true,
    createdAt: now(),
    updatedAt: now(),
  });

  db.transactions.push(...seedTransactionsFor(userId));
  console.log('[store] Seeded demo data (login: demo@fintechnexus.app / demo1234).');
}

export { db, CATEGORIES };
