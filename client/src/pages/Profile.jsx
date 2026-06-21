import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiLogOut, FiSave } from 'react-icons/fi';
import api from '../lib/api';
import { Card, Badge, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AED'];

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    address: user?.address || '',
    preferredCurrency: user?.preferredCurrency || 'USD',
    upiId: user?.upiId || '',
    metamaskId: user?.metamaskId || '',
  });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', form);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Profile</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage your account & preferences</p>
        </div>
        <button onClick={handleLogout} className="btn-ghost"><FiLogOut /> Log out</button>
      </div>

      {/* Identity header */}
      <Card>
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-brand-gradient grid place-items-center text-2xl font-bold text-white">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold text-white">{user?.name}</p>
            <p className="text-sm text-slate-500 truncate">{user?.email}</p>
            <div className="mt-1.5 flex gap-2">
              <Badge tone={user?.kyc ? 'green' : 'amber'}>{user?.kyc ? 'KYC Verified' : 'KYC Pending'}</Badge>
              <Badge tone="slate">{user?.preferredCurrency}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Editable details */}
        <Card>
          <p className="text-sm font-bold text-white mb-4">Personal details</p>
          <form onSubmit={save} className="space-y-3">
            <div>
              <label className="label">Full name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Mobile</label>
                <input className="input" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+1 555 …" />
              </div>
              <div>
                <label className="label">Currency</label>
                <select className="input" value={form.preferredCurrency} onChange={(e) => setForm({ ...form, preferredCurrency: e.target.value })}>
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Address</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="City, Country" />
            </div>
            <button className="btn-primary w-full" disabled={saving}>{saving ? <Spinner /> : <><FiSave /> Save changes</>}</button>
          </form>
        </Card>

        {/* Linked identifiers */}
        <Card>
          <p className="text-sm font-bold text-white mb-4">Linked identifiers</p>
          <form onSubmit={save} className="space-y-3">
            <div>
              <label className="label">UPI ID</label>
              <input className="input" value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="you@nexus" />
            </div>
            <div>
              <label className="label">Wallet address (MetaMask)</label>
              <input className="input font-mono text-xs" value={form.metamaskId} onChange={(e) => setForm({ ...form, metamaskId: e.target.value })} placeholder="0x…" />
            </div>
            <button className="btn-ghost w-full" disabled={saving}>{saving ? <Spinner /> : 'Update identifiers'}</button>
          </form>
          <div className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-500">
            Preferences are stored against your demo account only. No external wallets are connected.
          </div>
        </Card>
      </div>
    </div>
  );
}
