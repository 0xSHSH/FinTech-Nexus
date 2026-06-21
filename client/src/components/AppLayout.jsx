import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid, FiList, FiSend, FiTrendingUp, FiShield, FiUser, FiLogOut, FiMenu, FiX,
} from 'react-icons/fi';
import Logo from './Logo';
import { DemoBadge } from './ui';
import { useAuth } from '../context/AuthContext';
import { classNames } from '../lib/format';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/transactions', label: 'Transactions', icon: FiList },
  { to: '/payments', label: 'Payments', icon: FiSend },
  { to: '/crypto', label: 'Crypto', icon: FiTrendingUp },
  { to: '/kyc', label: 'Bank & KYC', icon: FiShield },
  { to: '/profile', label: 'Profile', icon: FiUser },
];

function SidebarContent({ user, onLogout, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => classNames('nav-link', isActive && 'nav-link-active')}
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3">
        <div className="card p-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-brand-gradient grid place-items-center text-sm font-bold text-white">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
        </div>
        <button onClick={onLogout} className="nav-link w-full">
          <FiLogOut className="h-[18px] w-[18px]" />
          Log out
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block border-r border-white/[0.06] bg-ink-900/60 backdrop-blur-xl sticky top-0 h-screen">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="relative w-72 bg-ink-900 border-r border-white/10 animate-fade-up">
            <SidebarContent user={user} onLogout={handleLogout} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl px-4 sm:px-6 py-3">
          <button className="lg:hidden btn-ghost !p-2" onClick={() => setOpen(true)} aria-label="Menu">
            <FiMenu className="h-5 w-5" />
          </button>
          <div className="lg:hidden"><Logo withText={false} size={28} /></div>
          <div className="hidden lg:block text-sm text-slate-400">
            Welcome back, <span className="text-slate-200 font-medium">{user?.name?.split(' ')[0] || 'there'}</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <DemoBadge />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
