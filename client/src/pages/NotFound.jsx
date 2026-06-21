import { Link } from 'react-router-dom';
import { FiArrowLeft, FiHome } from 'react-icons/fi';
import Logo from '../components/Logo';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-glow-radial" />
      <div className="relative animate-fade-up">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <p className="text-[120px] sm:text-[160px] font-black leading-none gradient-text">404</p>
        <h1 className="mt-2 text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 text-slate-400 max-w-sm mx-auto">
          The page you're looking for drifted off into the blockchain. Let's get you back.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/dashboard" className="btn-primary px-6 py-3"><FiHome /> Dashboard</Link>
          <Link to="/" className="btn-ghost px-6 py-3"><FiArrowLeft /> Home</Link>
        </div>
      </div>
    </div>
  );
}
