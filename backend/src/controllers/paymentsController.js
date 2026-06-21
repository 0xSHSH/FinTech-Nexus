import { transfers, requests, transactions } from '../data/repo.js';
import { requireFields, validateAmount } from '../middleware/validate.js';

/**
 * DEMO money movement. No real funds are ever transferred.
 * Every payment is recorded in a sandbox ledger and mirrored as a transaction.
 */
export async function sendMoney(req, res) {
  requireFields(req.body, ['to', 'amount']);
  const amount = validateAmount(req.body.amount);
  const { to, note } = req.body;

  const transfer = await transfers.create({
    userId: req.userId,
    direction: 'sent',
    counterparty: to,
    note: note || '',
    amount,
    currency: req.user.preferredCurrency || 'USD',
    status: 'completed',
  });

  await transactions.create({
    userId: req.userId,
    amount,
    currency: transfer.currency,
    category: 'Miscellaneous',
    description: `Sent to ${to}${note ? ` — ${note}` : ''}`,
    transactionType: 'debit',
    timestamp: new Date(),
  });

  res.status(201).json({ transfer, demo: true });
}

export async function requestMoney(req, res) {
  requireFields(req.body, ['from', 'amount']);
  const amount = validateAmount(req.body.amount);
  const { from, note } = req.body;

  const request = await requests.create({
    userId: req.userId,
    from,
    amount,
    note: note || '',
    status: 'pending',
  });

  res.status(201).json({ request, demo: true });
}

export async function getPayments(req, res) {
  const [sent, requested] = await Promise.all([
    transfers.listByUser(req.userId),
    requests.listByUser(req.userId),
  ]);
  res.json({ transfers: sent, requests: requested });
}
