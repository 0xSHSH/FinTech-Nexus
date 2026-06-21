import { transactions, banks } from '../data/repo.js';
import { getMarket, buildPortfolio } from '../services/cryptoService.js';

// Aggregated dashboard payload — one call powers the whole dashboard.
export async function getOverview(req, res) {
  const [rows, bank, market] = await Promise.all([
    transactions.listByUser(req.userId),
    banks.findByUser(req.userId),
    getMarket(),
  ]);

  const income = rows.filter((t) => t.transactionType === 'credit').reduce((s, t) => s + t.amount, 0);
  const expense = rows.filter((t) => t.transactionType === 'debit').reduce((s, t) => s + t.amount, 0);

  const byCategory = {};
  for (const t of rows) {
    if (t.transactionType !== 'debit') continue;
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  }
  const spending = Object.entries(byCategory)
    .map(([category, amount]) => ({ category, amount: +amount.toFixed(2) }))
    .sort((a, b) => b.amount - a.amount);

  const { coins } = market;
  const { total: cryptoValue, allocation } = buildPortfolio(coins);
  const fiatBalance = bank?.amount || 0;

  res.json({
    netWorth: +(fiatBalance + cryptoValue).toFixed(2),
    fiatBalance: +fiatBalance.toFixed(2),
    cryptoValue,
    income: +income.toFixed(2),
    expense: +expense.toFixed(2),
    savingsRate: income ? +(((income - expense) / income) * 100).toFixed(1) : 0,
    recentTransactions: rows.slice(0, 6),
    spending,
    crypto: { allocation, coins: coins.slice(0, 4) },
    bank: bank ? { bankName: bank.bankName, accountNumberMasked: bank.accountNumberMasked, amount: bank.amount } : null,
    currency: req.user.preferredCurrency || 'USD',
  });
}
