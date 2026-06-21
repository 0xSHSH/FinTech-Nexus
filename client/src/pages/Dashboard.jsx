import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowUpRight, FiArrowDownLeft, FiSend, FiDownload, FiPlus, FiTrendingUp,
} from 'react-icons/fi';
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, XAxis,
} from 'recharts';
import api from '../lib/api';
import { Card, Badge, EmptyState } from '../components/ui';
import { StatCardSkeleton, ChartSkeleton, ListSkeleton } from '../components/Skeletons';
import { formatCurrency, formatRelative } from '../lib/format';

const PIE_COLORS = ['#22d3ee', '#3b82f6', '#8b5cf6', '#f472b6', '#34d399', '#fbbf24'];

function StatCard({ label, value, sub, tone }) {
  return (
    <Card hover className="animate-fade-up">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold text-white">{value}</p>
      {sub && <div className="mt-2">{sub}</div>}
    </Card>
  );
}

const QUICK = [
  { to: '/payments', label: 'Send', icon: FiSend },
  { to: '/payments', label: 'Request', icon: FiDownload },
  { to: '/transactions', label: 'Add', icon: FiPlus },
  { to: '/crypto', label: 'Invest', icon: FiTrendingUp },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/overview')
      .then((res) => active && setData(res.data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <EmptyState icon="⚠️" title="Couldn't load dashboard" hint={error} />;
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2"><ChartSkeleton /></div>
          <ListSkeleton rows={5} />
        </div>
      </div>
    );
  }

  const { currency } = data;
  const spendData = data.spending.slice(0, 6).map((s) => ({ name: s.category, value: s.amount }));
  const cryptoSpark = (data.crypto.coins[0]?.sparkline || []).map((v, i) => ({ i, v }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">Your unified financial overview</p>
        </div>
        <div className="flex gap-2">
          {QUICK.map(({ to, label, icon: Icon }) => (
            <Link key={label} to={to} className="btn-ghost !px-3" title={label}>
              <Icon className="h-4 w-4" /> <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Net worth"
          value={formatCurrency(data.netWorth, currency)}
          sub={<Badge tone="green">Fiat + Crypto</Badge>}
        />
        <StatCard
          label="Income"
          value={formatCurrency(data.income, currency)}
          sub={<span className="text-xs text-emerald-400 flex items-center gap-1"><FiArrowDownLeft /> Credited</span>}
        />
        <StatCard
          label="Expenses"
          value={formatCurrency(data.expense, currency)}
          sub={<span className="text-xs text-rose-400 flex items-center gap-1"><FiArrowUpRight /> Debited</span>}
        />
        <StatCard
          label="Savings rate"
          value={`${data.savingsRate}%`}
          sub={<Badge tone={data.savingsRate >= 0 ? 'cyan' : 'red'}>This period</Badge>}
        />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Crypto trend */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-bold text-white">{data.crypto.coins[0]?.name || 'Bitcoin'} trend</p>
              <p className="text-xs text-slate-500">24h price movement (demo data)</p>
            </div>
            <p className="text-lg font-bold text-white">
              {formatCurrency(data.crypto.coins[0]?.price || 0, 'USD')}
            </p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cryptoSpark} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="i" hide />
                <Tooltip
                  contentStyle={{ background: '#0f111d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                  labelStyle={{ display: 'none' }}
                  formatter={(v) => [formatCurrency(v, 'USD'), 'Price']}
                />
                <Area type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={2} fill="url(#area)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Spending categories */}
        <Card>
          <p className="text-sm font-bold text-white mb-2">Spending by category</p>
          {spendData.length === 0 ? (
            <EmptyState icon="📊" title="No spending yet" hint="Add a transaction to see insights." />
          ) : (
            <>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={spendData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={3}>
                      {spendData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#0f111d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                      formatter={(v, n) => [formatCurrency(v, currency), n]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 space-y-1.5">
                {spendData.slice(0, 4).map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-400">
                      <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {s.name}
                    </span>
                    <span className="text-slate-200 font-medium">{formatCurrency(s.value, currency)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Recent transactions */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-white">Recent transactions</p>
            <Link to="/transactions" className="text-xs text-accent-cyan hover:underline">View all</Link>
          </div>
          {data.recentTransactions.length === 0 ? (
            <EmptyState icon="🧾" title="No transactions yet" />
          ) : (
            <div className="divide-y divide-white/5">
              {data.recentTransactions.map((t) => {
                const credit = t.transactionType === 'credit';
                return (
                  <div key={t._id} className="flex items-center gap-3 py-3">
                    <div className={`h-9 w-9 rounded-xl grid place-items-center ${credit ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                      {credit ? <FiArrowDownLeft /> : <FiArrowUpRight />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-200">{t.description || t.category}</p>
                      <p className="text-xs text-slate-500">{t.category} · {formatRelative(t.timestamp)}</p>
                    </div>
                    <p className={`text-sm font-semibold ${credit ? 'text-emerald-400' : 'text-slate-200'}`}>
                      {credit ? '+' : '−'}{formatCurrency(t.amount, t.currency || currency)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Crypto + bank previews */}
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-white">Portfolio</p>
              <Link to="/crypto" className="text-xs text-accent-cyan hover:underline">Details</Link>
            </div>
            <p className="text-2xl font-extrabold text-white">{formatCurrency(data.cryptoValue, 'USD')}</p>
            <div className="mt-3 space-y-2">
              {data.crypto.allocation.slice(0, 3).map((a, i) => (
                <div key={a.symbol} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{a.symbol}</span>
                  <span className="text-slate-200">{a.pct}%</span>
                </div>
              ))}
            </div>
          </Card>

          {data.bank && (
            <Card>
              <p className="text-sm font-bold text-white mb-1">{data.bank.bankName}</p>
              <p className="text-xs text-slate-500">{data.bank.accountNumberMasked}</p>
              <p className="mt-3 text-xl font-bold text-white">{formatCurrency(data.bank.amount, currency)}</p>
              <Link to="/kyc" className="mt-3 inline-block text-xs text-accent-cyan hover:underline">Manage account</Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
