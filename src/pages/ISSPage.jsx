import { Suspense, lazy } from 'react';
import {
  Satellite, RefreshCw, MapPin, Zap, Clock, Users,
  Navigation, Activity,
} from 'lucide-react';
import { useISSTracker } from '../hooks/useISSTracker';
import { useTheme } from '../context/ThemeContext';
import {
  StatCard, Skeleton, SectionHeader, ErrorBanner, LiveIndicator, Card,
} from '../components/UI';

const ISSMap = lazy(() => import('../map/ISSMap'));

function AstronautList({ people, isDark }) {
  if (!people?.length) {
    return (
      <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
        No astronaut data available.
      </p>
    );
  }

  const issAstronauts = people.filter((p) => p.craft === 'ISS');
  const others = people.filter((p) => p.craft !== 'ISS');

  return (
    <div className="space-y-2">
      {issAstronauts.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-indigo-400 mb-1.5 uppercase tracking-wider">
            ISS Crew
          </p>
          <div className="space-y-1.5">
            {issAstronauts.map((p) => (
              <div
                key={p.name}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm
                  ${isDark ? 'bg-white/5 border border-white/10' : 'bg-slate-50 border border-slate-100'}
                `}
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                  {p.name.charAt(0)}
                </div>
                <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{p.name}</span>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                  {p.craft}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {others.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-amber-400 mb-1.5 uppercase tracking-wider">
            Other Spacecraft
          </p>
          <div className="space-y-1.5">
            {others.map((p) => (
              <div
                key={p.name}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm
                  ${isDark ? 'bg-white/5 border border-white/10' : 'bg-slate-50 border border-slate-100'}
                `}
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                  {p.name.charAt(0)}
                </div>
                <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{p.name}</span>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-400">
                  {p.craft}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ISSPage() {
  const { isDark } = useTheme();
  const { currentPos, positions, speed, astronauts, loading, error, lastUpdated, refresh } = useISSTracker();

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-10 space-y-10 pb-28 min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <SectionHeader
            title="ISS Live Tracker"
            subtitle="Real-time International Space Station tracking"
            icon={Satellite}
          />
        </div>
        <div className="flex items-center gap-3">
          <LiveIndicator />
          <button
            id="iss-refresh"
            onClick={refresh}
            disabled={loading}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
              bg-indigo-600 hover:bg-indigo-500 text-white btn-glow
              disabled:opacity-50 disabled:cursor-not-allowed transition-all
            `}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={refresh} />}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {loading && !currentPos ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`rounded-2xl p-4 ${isDark ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
              <Skeleton lines={3} />
            </div>
          ))
        ) : (
          <>
            <StatCard
              label="Latitude"
              value={currentPos ? `${currentPos.latitude.toFixed(3)}°` : '—'}
              icon={MapPin}
              color="indigo"
              subtitle="Current position"
            />
            <StatCard
              label="Longitude"
              value={currentPos ? `${currentPos.longitude.toFixed(3)}°` : '—'}
              icon={Navigation}
              color="blue"
              subtitle="Current position"
            />
            <StatCard
              label="Speed"
              value={speed ? `${speed.toFixed(0)}` : '—'}
              icon={Zap}
              color="yellow"
              subtitle="km/h (approx)"
            />
            <StatCard
              label="In Space"
              value={astronauts.number || '—'}
              icon={Users}
              color="pink"
              subtitle="Astronauts"
            />
          </>
        )}
      </div>

      {/* More stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          label="Location"
          value={currentPos?.locationName ? currentPos.locationName.split('/')[0].trim() : '—'}
          icon={MapPin}
          color="green"
          subtitle="Over region"
        />
        <StatCard
          label="Tracked Positions"
          value={positions.length}
          icon={Activity}
          color="indigo"
          subtitle="Last 15 points"
        />
        <StatCard
          label="Last Updated"
          value={lastUpdated ? lastUpdated.toLocaleTimeString() : '—'}
          icon={Clock}
          color="blue"
          subtitle="Auto-refreshes every 15s"
        />
      </div>

      {/* Map + Astronauts */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Map */}
        <div className="md:col-span-3">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                🌍 Live Map
              </h3>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-indigo-500 rounded inline-block" style={{ borderStyle: 'dashed' }} />
                  Trajectory
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-base">🛸</span>
                  ISS
                </span>
              </div>
            </div>
            <Suspense fallback={
              <div className={`h-[500px] rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Loading map...</p>
                </div>
              </div>
            }>
              <div className="h-[500px] rounded-2xl overflow-hidden">
                <ISSMap currentPos={currentPos} positions={positions} />
              </div>
            </Suspense>
          </Card>
        </div>

        {/* Astronauts */}
        <div>
          <Card className="h-full">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                <Users size={14} className="text-white" />
              </div>
              <div>
                <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  People in Space
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {astronauts.number} astronauts currently
                </p>
              </div>
            </div>
            <div className="overflow-y-auto max-h-[420px] pr-2">
              {loading && !astronauts.people.length ? (
                <Skeleton lines={4} />
              ) : (
                <AstronautList people={astronauts.people} isDark={isDark} />
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
