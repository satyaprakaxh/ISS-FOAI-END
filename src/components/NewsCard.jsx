import { ExternalLink, Calendar, User, Tag, ImageOff } from 'lucide-react';
import { formatDate, truncateText } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';

export default function NewsCard({ article }) {
  const { isDark } = useTheme();
  const [imgError, setImgError] = useState(false);

  const {
    title,
    description,
    author,
    source,
    publishedAt,
    urlToImage,
    url,
  } = article;

  return (
    <article
      className={`
        news-card rounded-2xl border overflow-hidden flex flex-col
        ${isDark
          ? 'bg-slate-900/60 border-white/10 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10'
          : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100'
        }
        transition-all duration-300
      `}
    >
      {/* Image */}
      <div className={`relative h-44 overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
        {urlToImage && !imgError ? (
          <img
            src={urlToImage}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageOff size={32} className="text-slate-500" />
          </div>
        )}
        {/* Category badge overlay */}
        <div className="absolute top-3 left-3">
          <span className="px-2 py-1 rounded-lg text-xs font-semibold bg-indigo-600/90 text-white backdrop-blur-sm">
            {source?.name || 'News'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <h3
          className={`font-semibold text-sm leading-snug line-clamp-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}
          title={title}
        >
          {truncateText(title, 100)}
        </h3>

        {description && (
          <p className={`text-xs leading-relaxed line-clamp-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {truncateText(description, 160)}
          </p>
        )}

        {/* Meta */}
        <div className={`flex flex-wrap gap-x-3 gap-y-1 text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'} mt-auto`}>
          {author && (
            <span className="flex items-center gap-1">
              <User size={11} />
              {truncateText(author, 25)}
            </span>
          )}
          {publishedAt && (
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {formatDate(publishedAt)}
            </span>
          )}
        </div>

        {/* Read more */}
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="
              mt-1 flex items-center justify-center gap-2
              px-4 py-2 rounded-xl text-xs font-semibold
              bg-indigo-600 hover:bg-indigo-500 text-white
              transition-all duration-200 btn-glow
            "
          >
            Read Full Article
            <ExternalLink size={11} />
          </a>
        )}
      </div>
    </article>
  );
}
