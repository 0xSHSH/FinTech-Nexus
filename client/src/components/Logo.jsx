export default function Logo({ size = 32, withText = true }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="0.5" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#0f111d" stroke="rgba(255,255,255,0.08)" />
        <path
          d="M20 44V20l24 24V20"
          fill="none"
          stroke="url(#logo-g)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withText && (
        <span className="text-[17px] font-extrabold tracking-tight text-white">
          FinTech<span className="gradient-text">Nexus</span>
        </span>
      )}
    </div>
  );
}
