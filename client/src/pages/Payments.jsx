import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { QRCodeCanvas } from 'qrcode.react';
import { FiSend, FiDownload, FiCheckCircle, FiClock } from 'react-icons/fi';
import api from '../lib/api';
import { Card, Badge, Spinner, EmptyState, DemoBadge } from '../components/ui';
import { ListSkeleton } from '../components/Skeletons';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatRelative } from '../lib/format';

function TabButton({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`btn flex-1 ${active ? 'bg-white/[0.08] text-white border border-white/10' : 'text-slate-400 hover:text-white'}`}>
      {children}
    </button>
  );
}

export default function Payments() {
  const { user } = useAuth();
  const [tab, setTab] = useState('send');
  const [history, setHistory] = useState(null);
  const [sendForm, setSendForm] = useState({ to: '', amount: '', note: '' });
  const [reqForm, setReqForm] = useState({ from: '', amount: '', note: '' });
  const [busy, setBusy] = useState(false);

  const load = () => {
    api.get('/payments')
      .then((res) => setHistory(res.data))
      .catch((err) => toast.error(err.message));
  };
  useEffect(load, []);

  const send = async (e) => {
    e.preventDefault();
    if (!sendForm.to || !(Number(sendForm.amount) > 0)) return toast.error('Enter recipient and amount.');
    setBusy(true);
    try {
      await api.post('/payments/send', { ...sendForm, amount: Number(sendForm.amount) });
      toast.success(`Sent ${formatCurrency(Number(sendForm.amount))} (demo)`);
      setSendForm({ to: '', amount: '', note: '' });
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const request = async (e) => {
    e.preventDefault();
    if (!reqForm.from || !(Number(reqForm.amount) > 0)) return toast.error('Enter sender and amount.');
    setBusy(true);
    try {
      await api.post('/payments/request', { ...reqForm, amount: Number(reqForm.amount) });
      toast.success('Money request created (demo)');
      setReqForm({ from: '', amount: '', note: '' });
      load();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  const upi = user?.upiId || `${(user?.email || 'user').split('@')[0]}@nexus`;
  const qrPayload = JSON.stringify({ upi, name: user?.name, demo: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Payments</h1>
          <p className="text-sm text-slate-400 mt-0.5">Send, request and collect via QR</p>
        </div>
        <DemoBadge />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Action panel */}
        <Card className="lg:col-span-2">
          <div className="flex gap-2 mb-5">
            <TabButton active={tab === 'send'} onClick={() => setTab('send')}><FiSend /> Send</TabButton>
            <TabButton active={tab === 'request'} onClick={() => setTab('request')}><FiDownload /> Request</TabButton>
          </div>

          {tab === 'send' ? (
            <form onSubmit={send} className="space-y-4 max-w-md">
              <div>
                <label className="label">Recipient (UPI / wallet / email)</label>
                <input className="input" value={sendForm.to} onChange={(e) => setSendForm({ ...sendForm, to: e.target.value })} placeholder="alice@nexus" />
              </div>
              <div>
                <label className="label">Amount</label>
                <input className="input" type="number" min="0" step="0.01" value={sendForm.amount} onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label">Note (optional)</label>
                <input className="input" value={sendForm.note} onChange={(e) => setSendForm({ ...sendForm, note: e.target.value })} placeholder="What's it for?" />
              </div>
              <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : <>Send money <FiSend /></>}</button>
              <p className="text-xs text-amber-400/80">⚠ Demo only — no real funds are moved.</p>
            </form>
          ) : (
            <form onSubmit={request} className="space-y-4 max-w-md">
              <div>
                <label className="label">Request from</label>
                <input className="input" value={reqForm.from} onChange={(e) => setReqForm({ ...reqForm, from: e.target.value })} placeholder="bob@nexus" />
              </div>
              <div>
                <label className="label">Amount</label>
                <input className="input" type="number" min="0" step="0.01" value={reqForm.amount} onChange={(e) => setReqForm({ ...reqForm, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <label className="label">Note (optional)</label>
                <input className="input" value={reqForm.note} onChange={(e) => setReqForm({ ...reqForm, note: e.target.value })} placeholder="Reason" />
              </div>
              <button className="btn-primary w-full py-3" disabled={busy}>{busy ? <Spinner /> : <>Request money <FiDownload /></>}</button>
            </form>
          )}
        </Card>

        {/* QR */}
        <Card>
          <p className="text-sm font-bold text-white mb-1">Your payment QR</p>
          <p className="text-xs text-slate-500 mb-4">Scan to pay {user?.name?.split(' ')[0] || 'you'}</p>
          <div className="bg-white rounded-2xl p-4 grid place-items-center">
            <QRCodeCanvas value={qrPayload} size={168} bgColor="#ffffff" fgColor="#0a0b14" level="M" includeMargin={false} />
          </div>
          <div className="mt-4 text-center">
            <p className="text-xs text-slate-500">UPI ID</p>
            <p className="text-sm font-semibold text-white">{upi}</p>
          </div>
        </Card>
      </div>

      {/* History */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div>
          <h2 className="text-sm font-bold text-white mb-3">Recent transfers</h2>
          {history === null ? <ListSkeleton rows={3} /> : history.transfers.length === 0 ? (
            <Card><EmptyState icon="💸" title="No transfers yet" hint="Send your first demo payment above." /></Card>
          ) : (
            <Card className="!p-0">
              <div className="divide-y divide-white/5">
                {history.transfers.map((t) => (
                  <div key={t._id} className="flex items-center gap-3 px-5 py-3">
                    <div className="h-9 w-9 rounded-xl bg-rose-500/15 text-rose-400 grid place-items-center"><FiSend /></div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">To {t.counterparty}</p>
                      <p className="text-xs text-slate-500">{t.note || 'Transfer'} · {formatRelative(t.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-200">−{formatCurrency(t.amount, t.currency)}</p>
                      <Badge tone="green"><FiCheckCircle className="h-3 w-3" /> {t.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div>
          <h2 className="text-sm font-bold text-white mb-3">Money requests</h2>
          {history === null ? <ListSkeleton rows={3} /> : history.requests.length === 0 ? (
            <Card><EmptyState icon="📩" title="No requests yet" hint="Create a money request above." /></Card>
          ) : (
            <Card className="!p-0">
              <div className="divide-y divide-white/5">
                {history.requests.map((r) => (
                  <div key={r._id} className="flex items-center gap-3 px-5 py-3">
                    <div className="h-9 w-9 rounded-xl bg-accent-blue/15 text-accent-blue grid place-items-center"><FiDownload /></div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">From {r.from}</p>
                      <p className="text-xs text-slate-500">{r.note || 'Request'} · {formatRelative(r.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-200">{formatCurrency(r.amount)}</p>
                      <Badge tone="amber"><FiClock className="h-3 w-3" /> {r.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
