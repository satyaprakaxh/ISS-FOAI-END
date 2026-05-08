import { useTheme } from '../context/ThemeContext';

// Stat card for ISS data
export function StatCard({ label, value, icon: Icon, color = 'indigo', subtitle }) {
  const { isDark } = useTheme();
  const colorMap = {
    indigo: 'from-indigo-500/20 to-indigo-600/10 border-indigo-500/30 text-indigo-400',
    green: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400',
    yellow: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400',
    pink: 'from-pink-500/20 to-pink-600/10 border-pink-500/30 text-pink-400',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400',
  };
  const cls = colorMap[color] || colorMap.indigo;

  return (
    <div
      className={`
        relative rounded-2xl p-5 border bg-gradient-to-br ${cls}
        ${isDark ? '' : 'bg-white/50'}
        transition-all duration-300 hover:scale-105
      `}
    >
      <div className="flex items-start justify-between mb-2">
        <span className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          {label}
        </span>
        {Icon && (
          <div className={`p-1.5 rounded-lg bg-gradient-to-br ${cls}`}>
            <Icon size={14} className={cls.split(' ').find(c => c.startsWith('text-'))} />
          </div>
        )}
      </div>
      <div className={`text-2xl font-bold font-orbitron ${isDark ? 'text-white' : 'text-slate-900'}`}>
        {value}
      </div>
      {subtitle && (
        <div className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          {subtitle}
        </div>
      )}
    </div>
  );
}

// Skeleton loader
export function Skeleton({ className = '', lines = 1 }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-4 w-full" />
      ))}
    </div>
  );
}

// Section header
export function SectionHeader({ title, subtitle, icon: Icon }) {
  const { isDark } = useTheme();
  return (
    <div className="flex items-center gap-3 mb-6">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          <Icon size={18} className="text-white" />
        </div>
      )}
      <div>
        <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
        {subtitle && (
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{subtitle}</p>
        )}
      </div>
    </div>
  );
}

// Error banner
export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
        <span className="text-red-400 text-sm">{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}

// Live indicator dot
export function LiveIndicator({ label = 'LIVE' }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div className="w-2 h-2 rounded-full bg-emerald-400" />
        <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-400 animate-ping opacity-75" />
      </div>
      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">{label}</span>
    </div>
  );
}

// Card wrapper
export function Card({ children, className = '' }) {
  const { isDark } = useTheme();
  return (
    <div
      className={`
        rounded-2xl border p-6 glass
        ${isDark ? 'glass-dark' : 'glass-light bg-white'}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

// Empty state
export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
          <Icon size={28} className="text-indigo-400" />
        </div>
      )}
      <div>
        <h3 className="font-semibold text-slate-300 mb-1">{title}</h3>
        {description && <p className="text-sm text-slate-500">{description}</p>}
      </div>
    </div>
  );
}
