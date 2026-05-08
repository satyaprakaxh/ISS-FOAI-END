import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Suspense } from 'react';

import { ThemeProvider, useTheme } from './context/ThemeContext';
import { DashboardProvider } from './context/DashboardContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import StarField from './components/StarField';
import Chatbot from './chatbot/Chatbot';

import ISSPage from './pages/ISSPage';
import NewsPage from './pages/NewsPage';
import ChartsPage from './pages/ChartsPage';

function AppLayout() {
  const { isDark } = useTheme();

  return (
    <div
      className={`min-h-screen w-full relative transition-colors duration-300 overflow-x-hidden ${
        isDark
          ? 'bg-[#020408] text-slate-100'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Animated starfield */}
      <StarField />

      {/* Subtle gradient overlay (dark mode) */}
      {isDark && (
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse at 20% 50%, rgba(99,102,241,0.05) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.05) 0%, transparent 60%)',
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 w-full">
        <Navbar />
        <main className="w-full">
          <Routes>
            <Route path="/" element={<ISSPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/charts" element={<ChartsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Chatbot floating */}
      <div className="relative z-50">
        <Chatbot />
      </div>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDark ? '#0f172a' : '#fff',
            color: isDark ? '#e2e8f0' : '#1e293b',
            border: `1px solid ${isDark ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.2)'}`,
            borderRadius: '14px',
            fontSize: '13px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: isDark ? '#0f172a' : '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: isDark ? '#0f172a' : '#fff' },
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <DashboardProvider>
          <BrowserRouter>
            <AppLayout />
          </BrowserRouter>
        </DashboardProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
