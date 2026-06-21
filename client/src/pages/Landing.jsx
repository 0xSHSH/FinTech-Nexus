import { Link } from 'react-router-dom';
import {
  FiArrowRight, FiZap, FiShield, FiTrendingUp, FiCreditCard, FiGlobe, FiLock, FiCheck,
} from 'react-icons/fi';
import Logo from '../components/Logo';
import { Badge } from '../components/ui';
import { formatCurrency } from '../lib/format';

const FEATURES = [
  { icon: FiZap, title: 'Instant transfers', desc: 'Move money in seconds with UPI, wallet-to-wallet, and QR payments — all in one tap.' },
  { icon: FiTrendingUp, title: 'Crypto + investing', desc: 'Track BTC, ETH, SOL and your portfolio allocation with live-style market data.' },
  { icon: FiCreditCard, title: 'Smart banking', desc: 'Link accounts, view balances, and categorize every transaction automatically.' },
  { icon: FiShield, title: 'Bank-grade security', desc: 'JWT auth, hashed passwords, and KYC flows built to fintech standards.' },
  { icon: FiGlobe, title: 'Unified wallet', desc: 'One dashboard for fiat and crypto. No more juggling five different apps.' },
  { icon: FiLock, title: 'Privacy first', desc: 'Your keys, your data. Secrets never touch the client; everything stays sandboxed.' },
];

const TESTIMONIALS = [
  { name: 'Aria Mehta', role: 'Product Designer', quote: 'The cleanest fintech UI I have used. Feels like Linear met Stripe.' },
  { name: 'Daniel Cho', role: 'Software Engineer', quote: 'Crypto and banking in one place, finally. The dashboard is gorgeous.' },
  { name: 'Priya Nair', role: 'Founder', quote: 'Instant payments and a portfolio view that actually makes sense.' },
];

function Stat({ value, label }) {
  return (
    <div>
      <div className="text-2xl sm:text-3xl font-extrabold text-white">{value}</div>
      <div className="text-xs sm:text-sm text-slate-500 mt-1">{label}</div>
    </div>
  );
}

function PreviewCard() {
  return (
    <div className="card p-5 w-full max-w-md mx-auto shadow-glow animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">Total net worth</p>
          <p className="text-3xl font-extrabold text-white mt-1">{formatCurrency(61904.21)}</p>
        </div>
        <Badge tone="green">+12.4%</Badge>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          ['Fiat', formatCurrency(18420, 'USD', true)],
          ['Crypto', formatCurrency(43484, 'USD', true)],
          ['Saved', formatCurrency(3120, 'USD', true)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white/[0.04] p-3">
            <p className="text-[11px] text-slate-500">{k}</p>
            <p className="text-sm font-semibold text-white mt-1">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-end gap-1.5 h-24">
        {[40, 62, 48, 75, 58, 88, 70, 96, 80, 64, 92, 78].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-brand-gradient opacity-80"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#security" className="hover:text-white transition">Security</a>
            <a href="#testimonials" className="hover:text-white transition">Customers</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-glow-radial" />
        <div className="relative max-w-6xl mx-auto px-5 pt-16 sm:pt-24 pb-16 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up">
            <Badge tone="cyan" className="mb-5">● Sandbox demo — no real money</Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05]">
              One wallet for your <span className="gradient-text">money & crypto</span>
            </h1>
            <p className="mt-5 text-lg text-slate-400 max-w-lg">
              FinTech Nexus unifies fiat and crypto into a single, beautiful dashboard — instant
              payments, investing, banking and KYC, all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary px-6 py-3 text-base">
                Open your wallet <FiArrowRight />
              </Link>
              <Link to="/login" className="btn-ghost px-6 py-3 text-base">
                Try the demo
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              <Stat value="180+" label="Countries" />
              <Stat value="$2.4B+" label="Volume (demo)" />
              <Stat value="99.99%" label="Uptime" />
            </div>
          </div>
          <PreviewCard />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-5 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge tone="violet" className="mb-3">Everything in one place</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Built for the way you actually spend</h2>
          <p className="mt-3 text-slate-400">Payments, investing and banking — designed to feel effortless.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card card-hover p-6">
              <div className="h-11 w-11 rounded-xl bg-white/[0.06] grid place-items-center mb-4">
                <Icon className="h-5 w-5 text-accent-cyan" />
              </div>
              <h3 className="text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Crypto + Fiat */}
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="card p-8 sm:p-12 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <Badge tone="cyan" className="mb-3">Crypto-fiat wallet</Badge>
            <h2 className="text-3xl font-extrabold text-white">Swap, hold and track — without the chaos</h2>
            <p className="mt-3 text-slate-400">
              See your fiat balance and crypto portfolio side by side. Allocation, 24h change and
              watchlist trends update with realistic market data — with a graceful mock fallback when
              no API key is set.
            </p>
            <ul className="mt-6 space-y-2.5">
              {['Live-style BTC / ETH / SOL pricing', 'Portfolio allocation breakdown', 'One-tap demo send & request'].map((t) => (
                <li key={t} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <span className="h-5 w-5 rounded-full bg-emerald-500/15 grid place-items-center">
                    <FiCheck className="h-3 w-3 text-emerald-400" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <PreviewCard />
        </div>
      </section>

      {/* Security */}
      <section id="security" className="max-w-6xl mx-auto px-5 py-16 sm:py-24">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <Badge tone="green" className="mb-3">Security & compliance</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Security isn't a feature. It's the foundation.</h2>
            <p className="mt-3 text-slate-400">
              Every credential lives in environment variables — never in source. Passwords are hashed
              with bcrypt, sessions are JWT-signed, and all financial flows run in a clearly-labeled
              sandbox. No real money ever moves.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ['bcrypt password hashing', FiLock],
              ['JWT-signed sessions', FiShield],
              ['Env-based secrets', FiCheck],
              ['Sandbox-only transactions', FiZap],
            ].map(([t, Icon]) => (
              <div key={t} className="card p-5">
                <Icon className="h-5 w-5 text-accent-violet mb-3" />
                <p className="text-sm font-semibold text-white">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="max-w-6xl mx-auto px-5 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-white">Loved by builders</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card p-6">
              <p className="text-sm text-slate-300 leading-relaxed">“{t.quote}”</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-brand-gradient grid place-items-center text-sm font-bold text-white">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 py-16">
        <div className="card p-10 sm:p-16 text-center bg-glow-radial">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Ready to take control of your money?</h2>
          <p className="mt-3 text-slate-400">Open your sandbox wallet in seconds. No card required.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/register" className="btn-primary px-7 py-3 text-base">Get started free <FiArrowRight /></Link>
            <Link to="/login" className="btn-ghost px-7 py-3 text-base">Sign in</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] mt-8">
        <div className="max-w-6xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} FinTech Nexus. Sandbox demo project — not a real financial service.
          </p>
        </div>
      </footer>
    </div>
  );
}
