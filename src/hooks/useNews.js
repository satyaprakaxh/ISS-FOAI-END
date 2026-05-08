import { useState, useCallback } from 'react';
import { fetchNews, searchNews, refreshNews } from '../services/newsService';
import { useDashboard } from '../context/DashboardContext';
import { debounce } from '../utils/helpers';

export function useNews() {
  const { setNewsArticles, setNewsCategory } = useDashboard();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('technology');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'source'
  const [searchQuery, setSearchQuery] = useState('');

  const loadNews = useCallback(async (cat) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNews(cat);
      const sorted = sortArticles(data, sortBy);
      setArticles(sorted);
      setNewsArticles(sorted);
    } catch (err) {
      setError(err.message || 'Failed to fetch news');
    } finally {
      setLoading(false);
    }
  }, [sortBy, setNewsArticles]);

  const changeCategory = useCallback(async (newCat) => {
    setCategory(newCat);
    setNewsCategory(newCat);
    setSearchQuery('');
    await loadNews(newCat);
  }, [loadNews, setNewsCategory]);

  const handleSearch = useCallback(
    debounce(async (query) => {
      if (!query.trim()) {
        loadNews(category);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await searchNews(query);
        setArticles(sortArticles(data, sortBy));
      } catch (err) {
        setError(err.message || 'Search failed');
      } finally {
        setLoading(false);
      }
    }, 500),
    [category, sortBy, loadNews]
  );

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await refreshNews(category);
      setArticles(sortArticles(data, sortBy));
      setNewsArticles(data);
    } catch (err) {
      setError(err.message || 'Refresh failed');
    } finally {
      setLoading(false);
    }
  }, [category, sortBy, setNewsArticles]);

  const handleSortChange = useCallback((newSort) => {
    setSortBy(newSort);
    setArticles((prev) => sortArticles([...prev], newSort));
  }, []);

  return {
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
  };
}

function sortArticles(articles, sortBy) {
  if (sortBy === 'date') {
    return [...articles].sort(
      (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
    );
  }
  if (sortBy === 'source') {
    return [...articles].sort((a, b) =>
      (a.source?.name || '').localeCompare(b.source?.name || '')
    );
  }
  return articles;
}
