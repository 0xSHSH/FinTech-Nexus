import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Badge } from './ui';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden border-r border-white/[0.06]">
        <div className="absolute inset-0 bg-glow-radial" />
        <Link to="/" className="relative"><Logo /></Link>
        <div className="relative">
          <Badge tone="cyan" className="mb-4">● Sandbox demo</Badge>
          <h1 className="text-4xl font-extrabold text-white leading-tight">
            Your money & crypto,<br /><span className="gradient-text">beautifully unified.</span>
          </h1>
          <p className="mt-4 text-slate-400 max-w-sm">
            Instant payments, investing and banking in a single premium dashboard.
          </p>
        </div>
        <p className="relative text-xs text-slate-600">No real funds move. Built for demonstration.</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="lg:hidden mb-8"><Link to="/"><Logo /></Link></div>
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-7">{children}</div>
          <div className="mt-6 text-sm text-slate-400">{footer}</div>
        </div>
      </div>
    </div>
  );
}
