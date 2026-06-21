import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiDownload, FiTrash2, FiArrowUpRight, FiArrowDownLeft } from 'react-icons/fi';
import api from '../lib/api';
import { Card, Badge, Modal, Spinner, EmptyState } from '../components/ui';
import { ListSkeleton } from '../components/Skeletons';
import { formatCurrency, formatDate } from '../lib/format';

const CATEGORIES = [
  'Salary', 'Groceries', 'Entertainment', 'Utilities', 'Healthcare',
  'Travel', 'Dining', 'Education', 'Investment', 'Miscellaneous',
];

function AddModal({ open, onClose, onAdded }) {
  const empty = { amount: '', category: 'Groceries', transactionType: 'debit', description: '' };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return toast.error('Enter a valid amount.');
    setSaving(true);
    try {
      const { data } = await api.post('/transactions', { ...form, amount: Number(form.amount) });
      toast.success('Transaction added');
      onAdded(data.transaction);
      setForm(empty);
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add transaction">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setForm({ ...form, transactionType: 'debit' })}
            className={`btn ${form.transactionType === 'debit' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'btn-ghost'}`}>
            Expense
          </button>
          <button type="button" onClick={() => setForm({ ...form, transactionType: 'credit' })}
            className={`btn ${form.transactionType === 'credit' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'btn-ghost'}`}>
            Income
          </button>
        </div>
        <div>
          <label className="label">Amount</label>
          <input className="input" type="number" min="0" step="0.01" value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Description</label>
          <input className="input" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Grocery run" />
        </div>
        <button className="btn-primary w-full py-3" disabled={saving}>
          {saving ? <Spinner /> : 'Add transaction'}
        </button>
      </form>
    </Modal>
  );
}

export default function Transactions() {
  const [rows, setRows] = useState(null);
  const [summary, setSummary] = useState({ income: 0, expense: 0, net: 0 });
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const load = () => {
    setRows(null);
    api.get('/transactions')
      .then((res) => { setRows(res.data.transactions); setSummary(res.data.summary); })
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    return rows.filter((t) => {
      if (typeFilter && t.transactionType !== typeFilter) return false;
      if (catFilter && t.category !== catFilter) return false;
      if (search && !`${t.description} ${t.category}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [rows, search, typeFilter, catFilter]);

  const remove = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      setRows((r) => r.filter((t) => t._id !== id));
      toast.success('Deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const exportCsv = () => {
    const header = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Currency'];
    const lines = filtered.map((t) => [
      formatDate(t.timestamp), t.transactionType, t.category,
      `"${(t.description || '').replace(/"/g, '""')}"`, t.amount, t.currency || 'USD',
    ].join(','));
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  return (
    <div className="space-y-6">
      <AddModal open={open} onClose={() => setOpen(false)} onAdded={() => load()} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Transactions</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track, filter and export your activity</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={exportCsv} disabled={!filtered.length}>
            <FiDownload /> <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <FiPlus /> Add
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card><p className="text-xs text-slate-400">Income</p><p className="mt-1 text-xl font-bold text-emerald-400">{formatCurrency(summary.income)}</p></Card>
        <Card><p className="text-xs text-slate-400">Expenses</p><p className="mt-1 text-xl font-bold text-rose-400">{formatCurrency(summary.expense)}</p></Card>
        <Card><p className="text-xs text-slate-400">Net</p><p className="mt-1 text-xl font-bold text-white">{formatCurrency(summary.net)}</p></Card>
      </div>

      {/* Filters */}
      <Card className="!p-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4" />
            <input className="input pl-10" placeholder="Search descriptions…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-40" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="credit">Income</option>
            <option value="debit">Expense</option>
          </select>
          <select className="input sm:w-44" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </Card>

      {/* List */}
      {error ? (
        <EmptyState icon="⚠️" title="Couldn't load transactions" hint={error} />
      ) : rows === null ? (
        <ListSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon="🧾" title="No transactions found" hint="Try clearing filters or add your first transaction."
          action={<button className="btn-primary" onClick={() => setOpen(true)}><FiPlus /> Add transaction</button>} /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <div className="divide-y divide-white/5">
            {filtered.map((t) => {
              const credit = t.transactionType === 'credit';
              return (
                <div key={t._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/[0.02] group">
                  <div className={`h-10 w-10 rounded-xl grid place-items-center ${credit ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                    {credit ? <FiArrowDownLeft /> : <FiArrowUpRight />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-200">{t.description || t.category}</p>
                    <p className="text-xs text-slate-500">{formatDate(t.timestamp)}</p>
                  </div>
                  <Badge tone="slate">{t.category}</Badge>
                  <p className={`w-24 text-right text-sm font-semibold ${credit ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {credit ? '+' : '−'}{formatCurrency(t.amount, t.currency)}
                  </p>
                  <button onClick={() => remove(t._id)} className="text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition" title="Delete">
                    <FiTrash2 />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
