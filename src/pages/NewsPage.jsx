import { useEffect } from 'react';
import {
  Newspaper, RefreshCw, Search, SortAsc, Filter,
} from 'lucide-react';
import { useNews } from '../hooks/useNews';
import { useTheme } from '../context/ThemeContext';
import NewsCard from '../components/NewsCard';
import { SectionHeader, ErrorBanner, EmptyState, Card } from '../components/UI';

const CATEGORIES = [
  { id: 'technology', label: 'Technology', emoji: '💻' },
  { id: 'science', label: 'Science', emoji: '🔬' },
  { id: 'general', label: 'Space & General', emoji: '🚀' },
  { id: 'business', label: 'Business', emoji: '📈' },
];

function NewsCardSkeleton({ isDark }) {
  return (
    <div className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-slate-900/60 border-white/10' : 'bg-white border-slate-200'}`}>
      <div className={`h-44 ${isDark ? 'bg-slate-800' : 'bg-slate-100'} skeleton`} />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-4/5" />
        <div className="skeleton h-8 w-full mt-2" />
      </div>
    </div>
  );
}

export default function NewsPage() {
  const { isDark } = useTheme();
  const {
    articles,
    loading,
    error,
    category,
    sortBy,
    searchQuery,
    setSearchQuery,
    changeCategory,
    handleSearch,
    handleRefresh,
    handleSortChange,
    loadNews,
  } = useNews();

  // Initial load
  useEffect(() => {
    loadNews('technology');
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    handleSearch(val);
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-10 space-y-10 pb-28 min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <SectionHeader
          title="News Dashboard"
          subtitle={`${articles.length} articles • ${category}`}
          icon={Newspaper}
        />
        <button
          id="news-refresh"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white btn-glow disabled:opacity-50 transition-all"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={handleRefresh} />}

      {/* Filters bar */}
      <Card className="!p-6">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className={`flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5 border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            <Search size={15} className={isDark ? 'text-slate-400' : 'text-slate-400'} />
            <input
              id="news-search"
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search articles..."
              className={`flex-1 bg-transparent text-sm outline-none ${isDark ? 'text-slate-200 placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'}`}
            />
          </div>

          {/* Sort */}
          <div className={`flex items-center gap-2 rounded-xl px-3 py-2.5 border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
            <SortAsc size={15} className="text-slate-400" />
            <select
              id="news-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className={`bg-transparent text-sm outline-none cursor-pointer ${isDark ? 'text-slate-200' : 'text-slate-700'}`}
            >
              <option value="date">Sort by Date</option>
              <option value="source">Sort by Source</option>
            </select>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mt-3">
          {CATEGORIES.map(({ id, label, emoji }) => (
            <button
              key={id}
              id={`category-${id}`}
              onClick={() => changeCategory(id)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200
                ${category === id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : isDark
                    ? 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/10'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                }
              `}
            >
              <span>{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </Card>

      {/* Article grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <NewsCardSkeleton key={i} isDark={isDark} />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="No articles found"
          description={
            searchQuery
              ? `No results for "${searchQuery}". Try a different search term.`
              : 'No articles available for this category.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {articles.map((article, i) => (
            <div key={`${article.url}-${i}`} className="animate-slideInUp" style={{ animationDelay: `${i * 0.05}s` }}>
              <NewsCard article={article} />
            </div>
          ))}
        </div>
      )}

      {/* Article count footer */}
      {!loading && articles.length > 0 && (
        <p className={`text-center text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          Showing {articles.length} articles · Cached for 15 minutes
        </p>
      )}
    </div>
  );
}
