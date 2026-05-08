import { createContext, useContext, useState, useEffect } from 'react';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const [issData, setIssData] = useState(null);
  const [astronauts, setAstronauts] = useState({ number: 0, people: [] });
  const [issPositions, setIssPositions] = useState([]);
  const [issSpeed, setIssSpeed] = useState(null);
  const [newsArticles, setNewsArticles] = useState([]);
  const [newsCategory, setNewsCategory] = useState('technology');

  // Build a text summary of dashboard data for chatbot context
  const getDashboardContext = () => {
    const pos = issData
      ? `Latitude: ${issData.latitude?.toFixed(4)}, Longitude: ${issData.longitude?.toFixed(4)}, Location: ${issData.locationName || 'Unknown'}`
      : 'ISS position not yet fetched';

    const speed = issSpeed ? `${issSpeed.toFixed(0)} km/h` : 'Calculating...';
    const astronautList = astronauts.people.length
      ? astronauts.people.map((p) => `${p.name} (${p.craft})`).join(', ')
      : 'No astronaut data available';

    const newsSnippets = newsArticles
      .slice(0, 8)
      .map((a, i) => `${i + 1}. "${a.title}" by ${a.source?.name || 'Unknown'} (${a.publishedAt?.slice(0, 10) || 'N/A'})`)
      .join('\n');

    return `
ISS LIVE DATA:
- Position: ${pos}
- Speed: ${speed}
- Tracked positions: ${issPositions.length}
- Last updated: ${issData?.timestamp ? new Date(issData.timestamp).toLocaleTimeString() : 'N/A'}

ASTRONAUTS IN SPACE:
- Total count: ${astronauts.number}
- Names: ${astronautList}

NEWS DASHBOARD:
- Current category: ${newsCategory}
- Total articles loaded: ${newsArticles.length}
${newsSnippets}
    `.trim();
  };

  return (
    <DashboardContext.Provider
      value={{
        issData, setIssData,
        astronauts, setAstronauts,
        issPositions, setIssPositions,
        issSpeed, setIssSpeed,
        newsArticles, setNewsArticles,
        newsCategory, setNewsCategory,
        getDashboardContext,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
  return ctx;
}
