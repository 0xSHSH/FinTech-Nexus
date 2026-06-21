import { banks } from '../data/repo.js';
import { users } from '../data/repo.js';
import { requireFields } from '../middleware/validate.js';

const DEMO_BANKS = ['State Bank of India', 'Punjab National Bank', 'HDFC Bank', 'ICICI Bank', 'Axis Bank'];

function maskAccount(accountNumber = '') {
  const digits = String(accountNumber).replace(/\D/g, '');
  const last4 = digits.slice(-4) || '0000';
  return `•••• •••• ${last4}`;
}

// DEMO: links a mock bank account. No real banking API is contacted.
export async function linkBank(req, res) {
  requireFields(req.body, ['bankName', 'ifscCode', 'accountNumber']);
  const { bankName, ifscCode, accountNumber, accountType, upiId } = req.body;

  const bank = await banks.upsertForUser(req.userId, {
    bankName,
    ifscCode,
    accountHolder: req.user.name || 'Account Holder',
    accountNumberMasked: maskAccount(accountNumber),
    accountType: accountType || 'Savings',
    amount: 18420.75, // demo opening balance
    upiId: upiId || req.user.upiId || `${(req.user.email || 'user').split('@')[0]}@nexus`,
    linked: true,
  });

  res.status(201).json({ bank, demo: true });
}

export async function getBank(req, res) {
  const bank = await banks.findByUser(req.userId);
  res.json({ bank, linked: !!bank });
}

export async function getKycStatus(req, res) {
  const bank = await banks.findByUser(req.userId);
  const checklist = [
    { id: 'email', label: 'Email verified', done: true },
    { id: 'profile', label: 'Profile completed', done: !!(req.user.mobile && req.user.address) },
    { id: 'bank', label: 'Bank account linked', done: !!bank },
    { id: 'identity', label: 'Identity verification', done: !!req.user.kyc },
  ];
  const completed = checklist.filter((c) => c.done).length;
  res.json({
    status: req.user.kyc ? 'verified' : 'pending',
    progress: Math.round((completed / checklist.length) * 100),
    checklist,
    availableBanks: DEMO_BANKS,
  });
}

// DEMO KYC approval — instant sandbox verification, no real identity checks.
export async function submitKyc(req, res) {
  const updated = await users.updateById(req.userId, { kyc: true });
  res.json({ status: 'verified', user: { id: updated._id, kyc: updated.kyc }, demo: true });
}
