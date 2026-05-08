import axios from 'axios';
import { setWithExpiry, getWithExpiry } from '../utils/helpers';

const NEWS_API_BASE = 'https://newsapi.org/v2';
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const CACHE_KEY_PREFIX = 'news_cache_';

// Fetch top headlines by category
export async function fetchNews(category = 'technology', pageSize = 20) {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;

  if (!apiKey) {
    throw new Error('Missing News API key in .env');
  }

  const cacheKey = `${CACHE_KEY_PREFIX}${category}`;
  const cached = getWithExpiry(cacheKey);
  if (cached) return cached;

  const response = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
    params: {
      category,
      pageSize,
      language: 'en',
      apiKey,
    },
  });

  const articles = (response.data.articles || []).filter(
    (a) => a.title && a.title !== '[Removed]'
  );

  setWithExpiry(cacheKey, articles, CACHE_TTL);
  return articles;
}

// Search news articles
export async function searchNews(query, pageSize = 20) {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;

  if (!apiKey) {
    throw new Error('Missing News API key in .env');
  }

  const cacheKey = `${CACHE_KEY_PREFIX}search_${query}`;
  const cached = getWithExpiry(cacheKey);
  if (cached) return cached;

  const response = await axios.get(`${NEWS_API_BASE}/everything`, {
    params: {
      q: query,
      pageSize,
      sortBy: 'publishedAt',
      language: 'en',
      apiKey,
    },
  });

  const articles = (response.data.articles || []).filter(
    (a) => a.title && a.title !== '[Removed]'
  );

  setWithExpiry(cacheKey, articles, CACHE_TTL);
  return articles;
}

// Force refresh (bypass cache)
export async function refreshNews(category = 'technology', pageSize = 20) {
  const apiKey = import.meta.env.VITE_NEWS_API_KEY;

  if (!apiKey) {
    throw new Error('Missing News API key in .env');
  }

  const response = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
    params: {
      category,
      pageSize,
      language: 'en',
      apiKey,
    },
  });

  const articles = (response.data.articles || []).filter(
    (a) => a.title && a.title !== '[Removed]'
  );

  const cacheKey = `${CACHE_KEY_PREFIX}${category}`;
  setWithExpiry(cacheKey, articles, CACHE_TTL);
  return articles;
}
