import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCheck, FiShield, FiCreditCard, FiLock } from 'react-icons/fi';
import api from '../lib/api';
import { Card, Badge, Spinner, EmptyState, DemoBadge } from '../components/ui';
import { StatCardSkeleton } from '../components/Skeletons';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/format';

export default function Kyc() {
  const { user, refresh } = useAuth();
  const [kyc, setKyc] = useState(null);
  const [bank, setBank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ bankName: 'HDFC Bank', ifscCode: '', accountNumber: '', accountType: 'Savings' });

  const load = async () => {
    setLoading(true);
    try {
      const [k, b] = await Promise.all([api.get('/kyc'), api.get('/bank')]);
      setKyc(k.data);
      setBank(b.data.bank);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const linkBank = async (e) => {
    e.preventDefault();
    if (!form.ifscCode || !form.accountNumber) return toast.error('Enter IFSC and account number.');
    setBusy(true);
    try {
      const { data } = await api.post('/bank/link', form);
      setBank(data.bank);
      toast.success('Bank linked (demo)');
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const verifyKyc = async () => {
    setBusy(true);
    try {
      await api.post('/kyc/submit');
      await refresh();
      toast.success('KYC verified (demo)');
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  if (loading) {
    return <div className="grid lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Bank & KYC</h1>
          <p className="text-sm text-slate-400 mt-0.5">Verification & linked accounts</p>
        </div>
        <DemoBadge />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* KYC status */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-white">KYC status</p>
            <Badge tone={kyc.status === 'verified' ? 'green' : 'amber'}>{kyc.status}</Badge>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-16 w-16">
              <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#22d3ee" strokeWidth="3"
                  strokeDasharray={`${kyc.progress} 100`} strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-sm font-bold text-white">{kyc.progress}%</span>
            </div>
            <div>
              <p className="text-xs text-slate-400">Profile completion</p>
              <p className="text-sm text-slate-200">{kyc.checklist.filter((c) => c.done).length}/{kyc.checklist.length} steps</p>
            </div>
          </div>
          {kyc.status !== 'verified' && (
            <button className="btn-primary w-full mt-4" onClick={verifyKyc} disabled={busy}>
              {busy ? <Spinner /> : 'Complete demo verification'}
            </button>
          )}
        </Card>

        {/* Security checklist */}
        <Card>
          <p className="text-sm font-bold text-white mb-3">Security checklist</p>
          <div className="space-y-2.5">
            {kyc.checklist.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <span className={`h-6 w-6 rounded-full grid place-items-center ${c.done ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/5 text-slate-500'}`}>
                  <FiCheck className="h-3.5 w-3.5" />
                </span>
                <span className={`text-sm ${c.done ? 'text-slate-200' : 'text-slate-500'}`}>{c.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* User details */}
        <Card>
          <p className="text-sm font-bold text-white mb-3">Account holder</p>
          <dl className="space-y-2 text-sm">
            {[['Name', user?.name], ['Email', user?.email], ['Mobile', user?.mobile || '—'], ['Address', user?.address || '—']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-slate-200 text-right truncate">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {/* Bank linking */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <FiCreditCard className="text-accent-cyan" />
            <p className="text-sm font-bold text-white">Linked bank account</p>
          </div>
          {bank ? (
            <div className="rounded-2xl p-5 bg-brand-gradient/10 border border-white/10 bg-gradient-to-br from-accent-blue/10 to-accent-violet/10">
              <div className="flex items-center justify-between">
                <p className="font-bold text-white">{bank.bankName}</p>
                <Badge tone="green">Linked</Badge>
              </div>
              <p className="mt-6 text-lg tracking-widest text-slate-200">{bank.accountNumberMasked}</p>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Balance</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(bank.amount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Type</p>
                  <p className="text-sm text-slate-200">{bank.accountType}</p>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState icon="🏦" title="No bank linked" hint="Link a demo account using the form." />
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <FiLock className="text-accent-violet" />
            <p className="text-sm font-bold text-white">{bank ? 'Re-link account' : 'Link a bank (demo)'}</p>
          </div>
          <form onSubmit={linkBank} className="space-y-3">
            <div>
              <label className="label">Bank</label>
              <select className="input" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })}>
                {(kyc.availableBanks || ['HDFC Bank']).map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">IFSC</label>
                <input className="input" value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} placeholder="HDFC0001234" />
              </div>
              <div>
                <label className="label">Account no.</label>
                <input className="input" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} placeholder="•••• 4291" />
              </div>
            </div>
            <button className="btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : 'Link account'}</button>
            <p className="text-xs text-amber-400/80">⚠ Demo — no real bank API is contacted.</p>
          </form>
        </Card>
      </div>
    </div>
  );
}
