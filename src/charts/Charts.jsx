import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

// Custom tooltip for charts
function ChartTooltip({ active, payload, label, unit = '' }) {
  const { isDark } = useTheme();
  if (!active || !payload?.length) return null;
  return (
    <div className={`rounded-xl p-3 border text-xs shadow-xl ${isDark ? 'bg-slate-900 border-indigo-500/30 text-slate-200' : 'bg-white border-slate-200 text-slate-800'}`}>
      {label && <p className="font-semibold mb-1 text-indigo-400">{label}</p>}
      {payload.map((p, i) => (
        <p key={i}>
          <span style={{ color: p.color }}>{p.name}:</span>{' '}
          <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}{unit}</strong>
        </p>
      ))}
    </div>
  );
}

// ISS Speed Line Chart
export function ISSSpeedChart({ data }) {
  const { isDark } = useTheme();

  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Waiting for speed data...
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(99,102,241,0.1)' : 'rgba(0,0,0,0.08)'} />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: isDark ? '#64748b' : '#94a3b8' }}
          domain={['auto', 'auto']}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip content={<ChartTooltip unit=" km/h" />} />
        <Line
          type="monotone"
          dataKey="speed"
          name="Speed"
          stroke="#6366f1"
          strokeWidth={2}
          dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }}
          activeDot={{ r: 5, fill: '#818cf8' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

// News Distribution Pie Chart
export function NewsDistributionChart({ data }) {
  const { isDark } = useTheme();

  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        No category data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
          nameKey="name"
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={PIE_COLORS[i % PIE_COLORS.length]}
              stroke="transparent"
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(val) => [`${val} articles`, 'Count']}
          contentStyle={{
            background: isDark ? '#0f172a' : '#fff',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: '12px',
            fontSize: '12px',
            color: isDark ? '#e2e8f0' : '#1e293b',
          }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(val) => (
            <span style={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: '12px' }}>{val}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
