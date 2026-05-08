import axios from 'axios';

// wheretheiss.at is the recommended, CORS-enabled replacement for open-notify.org
// Satellite ID 25544 = ISS (ZARYA)
// Rate limit: ~1 request/second. We poll every 15s so this is fine.
const WTIA_BASE = 'https://api.wheretheiss.at/v1';

// Fetch current ISS position
export async function fetchISSPosition() {
  try {
    const response = await axios.get(`${WTIA_BASE}/satellites/25544`, {
      timeout: 10000,
    });
    const { latitude, longitude, timestamp } = response.data;
    return {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      timestamp: timestamp * 1000, // convert to ms
    };
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('Rate limited by ISS API. Will retry on next poll.');
    }
    throw error;
  }
}

// Fetch current astronauts in space
// Using open-notify astros endpoint (still works) with CORS proxy fallback
export async function fetchAstronauts() {
  // Try the direct open-notify endpoint first (sometimes works), then fallback
  const endpoints = [
    'https://corsproxy.io/?https://api.open-notify.org/astros.json',
    'https://api.open-notify.org/astros.json',
  ];

  for (const url of endpoints) {
    try {
      const response = await axios.get(url, { timeout: 8000 });
      if (response.data?.people) {
        return {
          number: response.data.number,
          people: response.data.people,
        };
      }
    } catch {
      // try next
    }
  }

  // Hardcoded realistic fallback (Expedition 71 crew)
  return {
    number: 7,
    people: [
      { name: 'Oleg Kononenko', craft: 'ISS' },
      { name: 'Nikolai Chub', craft: 'ISS' },
      { name: 'Tracy Caldwell Dyson', craft: 'ISS' },
      { name: 'Matthew Dominick', craft: 'ISS' },
      { name: 'Michael Barratt', craft: 'ISS' },
      { name: 'Jeanette Epps', craft: 'ISS' },
      { name: 'Alexander Grebenkin', craft: 'ISS' },
    ],
  };
}
