import { Suspense, lazy, useState, useEffect } from 'react';
import { BarChart3, Activity, PieChart, Map, RefreshCw } from 'lucide-react';
import { ISSSpeedChart, NewsDistributionChart } from '../charts/Charts';
import { useDashboard } from '../context/DashboardContext';
import { useTheme } from '../context/ThemeContext';
import { Card, SectionHeader, Skeleton } from '../components/UI';
import { fetchNews } from '../services/newsService';

const ISSMap = lazy(() => import('../map/ISSMap'));

const CATEGORIES = ['technology', 'science', 'general', 'business'];

export default function ChartsPage() {
  const { isDark } = useTheme();
  const { issPositions, issSpeed, issData } = useDashboard();
  const [speedHistory, setSpeedHistory] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [loadingPie, setLoadingPie] = useState(true);

  // Build speed history from dashboard context
  useEffect(() => {
    if (issSpeed) {
      const entry = {
        time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        speed: Math.round(issSpeed),
      };
      setSpeedHistory((prev) => [...prev, entry].slice(-30));
    }
  }, [issSpeed]);

  // Build pie data from all categories
  useEffect(() => {
    const loadAllCategories = async () => {
      setLoadingPie(true);
      try {
        const results = await Promise.allSettled(
          CATEGORIES.map((cat) => fetchNews(cat, 10))
        );
        const data = results.map((r, i) => ({
          name: CATEGORIES[i].charAt(0).toUpperCase() + CATEGORIES[i].slice(1),
          value: r.status === 'fulfilled' ? r.value.length : 0,
        }));
        setPieData(data);
      } catch {
        // Use placeholder data on failure
        setPieData(CATEGORIES.map((c) => ({
          name: c.charAt(0).toUpperCase() + c.slice(1),
          value: Math.floor(Math.random() * 15) + 5,
        })));
      } finally {
        setLoadingPie(false);
      }
    };
    loadAllCategories();
  }, []);

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-10 space-y-10 pb-28 min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <SectionHeader
        title="Charts & Visualizations"
        subtitle="Real-time data analytics and insights"
        icon={BarChart3}
      />

      {/* Speed + Pie charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* ISS Speed Chart */}
        <Card className="!p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center">
              <Activity size={14} className="text-white" />
            </div>
            <div>
              <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                ISS Speed Over Time
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Last {speedHistory.length} measurements
              </p>
            </div>
          </div>

          {speedHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Collecting speed data...
              </p>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                Visit ISS Tracker first to populate data
              </p>
            </div>
          ) : (
            <ISSSpeedChart data={speedHistory} />
          )}
        </Card>

        {/* News Distribution Chart */}
        <Card className="!p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <PieChart size={14} className="text-white" />
            </div>
            <div>
              <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                News by Category
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Article distribution across categories
              </p>
            </div>
          </div>

          {loadingPie ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <NewsDistributionChart data={pieData} />
          )}
        </Card>
      </div>

      {/* ISS Map Chart */}
      <Card className="!p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
            <Map size={14} className="text-white" />
          </div>
          <div>
            <h3 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
              ISS Trajectory Map
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Last {issPositions.length} recorded positions
            </p>
          </div>
        </div>

        <Suspense fallback={
          <div className={`h-[400px] rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          <div className="h-[400px] rounded-2xl overflow-hidden">
            {issPositions.length > 0 ? (
              <ISSMap
                currentPos={issPositions[issPositions.length - 1]}
                positions={issPositions}
                autoFollow={false}
              />
            ) : (
              <div className={`h-full flex flex-col items-center justify-center gap-3 ${isDark ? 'bg-slate-800/50' : 'bg-slate-100'} rounded-2xl`}>
                <Map size={32} className="text-slate-400" />
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No ISS positions yet. Visit the ISS Tracker to start collecting data.
                </p>
              </div>
            )}
          </div>
        </Suspense>
      </Card>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        {[
          {
            label: 'Speed Data Points',
            value: speedHistory.length,
            color: 'from-indigo-500 to-blue-600',
          },
          {
            label: 'ISS Positions',
            value: issPositions.length,
            color: 'from-purple-500 to-pink-600',
          },
          {
            label: 'News Categories',
            value: pieData.filter((d) => d.value > 0).length,
            color: 'from-emerald-500 to-teal-600',
          },
          {
            label: 'Total Articles',
            value: pieData.reduce((acc, d) => acc + d.value, 0),
            color: 'from-amber-500 to-orange-600',
          },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className={`
              rounded-2xl p-4 border text-center
              ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}
            `}
          >
            <div className={`text-3xl font-bold font-orbitron bg-gradient-to-br ${color} bg-clip-text text-transparent`}>
              {value}
            </div>
            <div className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
