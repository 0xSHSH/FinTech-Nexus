import { transactions } from '../data/repo.js';
import { CATEGORIES } from '../models/index.js';
import { requireFields, validateAmount, HttpError } from '../middleware/validate.js';

export async function addTransaction(req, res) {
  const { category, transactionType, description, currency } = req.body;
  requireFields(req.body, ['amount', 'category', 'transactionType']);

  const amount = validateAmount(req.body.amount);
  if (!CATEGORIES.includes(category)) {
    throw new HttpError(400, `Invalid category. Allowed: ${CATEGORIES.join(', ')}.`);
  }
  if (!['debit', 'credit'].includes(transactionType)) {
    throw new HttpError(400, "transactionType must be 'debit' or 'credit'.");
  }

  const tx = await transactions.create({
    userId: req.userId,
    amount,
    currency: currency || req.user.preferredCurrency || 'USD',
    category,
    description: description || '',
    transactionType,
    timestamp: new Date(),
  });

  res.status(201).json({ transaction: tx });
}

export async function getTransactions(req, res) {
  const { type, category, search } = req.query;
  const rows = await transactions.listByUser(req.userId, { type, category, search });

  const summary = rows.reduce(
    (acc, t) => {
      if (t.transactionType === 'credit') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );
  summary.net = summary.income - summary.expense;

  res.json({ transactions: rows, summary, count: rows.length });
}

export async function deleteTransaction(req, res) {
  const ok = await transactions.deleteById(req.params.id, req.userId);
  if (!ok) throw new HttpError(404, 'Transaction not found.');
  res.json({ message: 'Transaction deleted.' });
}
