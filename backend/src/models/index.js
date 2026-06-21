import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const CATEGORIES = [
  'Salary', 'Groceries', 'Entertainment', 'Utilities', 'Healthcare',
  'Travel', 'Dining', 'Education', 'Investment', 'Miscellaneous',
];

const UserSchema = new Schema(
  {
    name: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    preferredCurrency: { type: String, default: 'USD' },
    mobile: { type: String, default: '' },
    address: { type: String, default: '' },
    upiId: { type: String, default: '' },
    metamaskId: { type: String, default: '' },
    kyc: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const TransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, default: '' },
    transactionType: { type: String, enum: ['debit', 'credit'], required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const BankSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bankName: { type: String, required: true },
    ifscCode: { type: String, required: true },
    accountHolder: { type: String, required: true },
    accountNumberMasked: { type: String, default: '' },
    accountType: { type: String, default: 'Savings' },
    amount: { type: Number, default: 0 },
    upiId: { type: String, required: true },
    linked: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const TransferSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    direction: { type: String, enum: ['sent', 'received'], required: true },
    counterparty: { type: String, required: true },
    note: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, default: 'completed' },
  },
  { timestamps: true }
);

const RequestSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    from: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'paid', 'declined'], default: 'pending' },
  },
  { timestamps: true }
);

export const User = model('User', UserSchema);
export const Transaction = model('Transaction', TransactionSchema);
export const Bank = model('Bank', BankSchema);
export const Transfer = model('Transfer', TransferSchema);
export const RequestMoney = model('RequestMoney', RequestSchema);
