import { useEffect, useState } from 'react';
import { FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';
import {
  AreaChart, Area, ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
} from 'recharts';
import api from '../lib/api';
import { Card, Badge, EmptyState } from '../components/ui';
import { StatCardSkeleton, ChartSkeleton } from '../components/Skeletons';
import { formatCurrency, formatNumber } from '../lib/format';

const PIE_COLORS = ['#22d3ee', '#3b82f6', '#8b5cf6', '#f472b6', '#34d399', '#fbbf24'];

function Sparkline({ data, up }) {
  const series = (data || []).map((v, i) => ({ i, v }));
  return (
    <div className="h-12 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series}>
          <defs>
            <linearGradient id={up ? 'up' : 'down'} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={up ? '#34d399' : '#fb7185'} stopOpacity={0.4} />
              <stop offset="100%" stopColor={up ? '#34d399' : '#fb7185'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={up ? '#34d399' : '#fb7185'} strokeWidth={1.8} fill={`url(#${up ? 'up' : 'down'})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Crypto() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/crypto/portfolio')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <EmptyState icon="⚠️" title="Couldn't load market data" hint={error} />;

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  const allocData = data.allocation.map((a) => ({ name: a.symbol, value: a.value }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Crypto</h1>
          <p className="text-sm text-slate-400 mt-0.5">Portfolio & live-style market</p>
        </div>
        <Badge tone={data.source === 'live' ? 'green' : 'amber'}>
          {data.source === 'live' ? '● Live data' : '● Mock data'}
        </Badge>
      </div>

      {/* Portfolio summary + allocation */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <p className="text-xs text-slate-400">Portfolio value</p>
          <p className="mt-1 text-3xl font-extrabold text-white">{formatCurrency(data.total, 'USD')}</p>
          <div className="mt-5 grid sm:grid-cols-2 gap-3">
            {data.allocation.slice(0, 4).map((a, i) => (
              <div key={a.symbol} className="rounded-xl bg-white/[0.04] p-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {a.name}
                </span>
                <span className="text-sm font-semibold text-white">{a.pct}%</span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="text-sm font-bold text-white mb-2">Allocation</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={allocData} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3}>
                  {allocData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#0f111d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                  formatter={(v, n) => [formatCurrency(v, 'USD'), n]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Market / watchlist */}
      <div>
        <h2 className="text-sm font-bold text-white mb-3">Market & watchlist</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.coins.map((c) => {
            const up = c.change24h >= 0;
            return (
              <Card key={c.id} hover>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.symbol}</p>
                  </div>
                  <Badge tone={up ? 'green' : 'red'}>
                    {up ? <FiArrowUpRight className="h-3 w-3" /> : <FiArrowDownRight className="h-3 w-3" />}
                    {Math.abs(c.change24h)}%
                  </Badge>
                </div>
                <p className="mt-3 text-xl font-extrabold text-white">{formatCurrency(c.price, 'USD')}</p>
                <Sparkline data={c.sparkline} up={up} />
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>Holdings: {formatNumber(c.holdings)} {c.symbol}</span>
                  <span className="text-slate-300">{formatCurrency(c.value, 'USD')}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Risk disclaimer */}
      <Card className="border-amber-500/20 bg-amber-500/[0.04]">
        <p className="text-sm font-semibold text-amber-300">Risk disclaimer</p>
        <p className="mt-1 text-xs text-amber-200/70 leading-relaxed">
          This is a sandbox demo. Prices and holdings are simulated and do not represent real markets.
          Crypto assets are volatile; nothing here is financial advice. No real funds are involved.
        </p>
      </Card>
    </div>
  );
}
