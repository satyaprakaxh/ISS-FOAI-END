# 🛸 AstroDash — Real-Time ISS & News Dashboard

A production-ready React + Vite dashboard for tracking the International Space Station in real-time, browsing the latest news, and chatting with an AI assistant powered by HuggingFace.

## ✨ Features

- **🌍 ISS Live Tracker** — Real-time ISS position updated every 15 seconds via open-notify.org
- **🗺️ Interactive Leaflet Map** — Custom ISS marker, trajectory path, dark/light tile layers
- **📊 Charts** — ISS speed history (Recharts line chart) + news category distribution (pie chart)
- **📰 News Dashboard** — NewsAPI integration with search, sort, and category filters
- **🤖 AI Chatbot** — HuggingFace Mistral-7B restricted to dashboard data only
- **🌙 Dark/Light Mode** — Persisted in localStorage
- **📱 Fully Responsive** — Mobile, tablet, and desktop

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_NEWS_API_KEY=your_news_api_key_here
VITE_AI_TOKEN=your_huggingface_api_token_here
```

**Get your API keys:**
- **NewsAPI**: Register at https://newsapi.org/register (free tier)
- **HuggingFace**: Get token at https://huggingface.co/settings/tokens (free account)

### 3. Run Locally

```bash
npm run dev
```

Open http://localhost:5173

## Deploy to Vercel

1. Push to GitHub
2. Import at vercel.com
3. Add env variables: `VITE_NEWS_API_KEY` and `VITE_AI_TOKEN`
4. Deploy!

The `vercel.json` handles SPA routing automatically.

## Tech Stack

React 18 + Vite | TailwindCSS v4 | React Router v6 | Recharts | Leaflet.js | Axios | Lucide React | React Hot Toast | HuggingFace Mistral-7B
