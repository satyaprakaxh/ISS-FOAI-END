// Haversine formula to calculate distance between two lat/lng points in km
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Calculate speed in km/h given two positions and time difference in ms
export function calculateSpeed(pos1, pos2, timeDiffMs) {
  if (!pos1 || !pos2 || timeDiffMs <= 0) return 27600; // ISS nominal speed
  const distKm = calculateDistance(
    pos1.latitude,
    pos1.longitude,
    pos2.latitude,
    pos2.longitude
  );
  const timeHours = timeDiffMs / (1000 * 60 * 60);
  const speed = timeHours > 0 ? distKm / timeHours : 27600;
  // Clamp to realistic ISS range: 25000–30000 km/h
  return Math.min(Math.max(speed, 25000), 30000);
}

// Format a timestamp into HH:MM:SS
export function formatTime(date) {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', { hour12: false });
}

// Format a date string for news
export function formatDate(dateStr) {
  if (!dateStr) return 'Unknown date';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Debounce utility
export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Local storage with expiry
export function setWithExpiry(key, value, ttlMs) {
  const item = { value, expiry: Date.now() + ttlMs };
  localStorage.setItem(key, JSON.stringify(item));
}

export function getWithExpiry(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    const item = JSON.parse(raw);
    if (Date.now() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch {
    return null;
  }
}

// Get approximate location name from coordinates (ocean/region heuristic)
export function getApproxLocation(lat, lon) {
  // Pacific Ocean
  if (lon > 120 && lon < -120 && lat > -60 && lat < 60) {
    if (lat > 0) return 'North Pacific Ocean';
    return 'South Pacific Ocean';
  }
  if (lat > 66.5) return 'Arctic Ocean';
  if (lat < -66.5) return 'Southern Ocean / Antarctica';
  if (lon >= -80 && lon <= 50 && lat >= -35 && lat <= 35) {
    if (lon < -10) return 'Atlantic Ocean';
    if (lat > 5 && lat < 25 && lon > -10 && lon < 35) return 'North Africa Region';
    if (lat < -10 && lon > 10 && lon < 50) return 'Central Africa Region';
    return 'Atlantic / Africa Region';
  }
  if (lon > 30 && lon < 120 && lat > -10 && lat < 60) {
    if (lon < 80) return 'Middle East / South Asia';
    return 'East Asia Region';
  }
  if (lon > -170 && lon < -50 && lat > 15 && lat < 75) return 'North America';
  if (lon > -85 && lon < -30 && lat > -60 && lat < 15) return 'South America';
  if (lat > 35 && lat < 70 && lon > -30 && lon < 60) return 'Europe';
  if (lon > 60 && lon < 180 && lat > -45 && lat < 0) return 'Indian Ocean / Australia';
  if (lon >= 50 && lon <= 100 && lat >= -10 && lat <= 25) return 'Indian Ocean';
  return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
}

// Truncate text
export function truncateText(text, maxLen) {
  if (!text) return '';
  return text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
}

// Generate star positions for background
export function generateStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 3 + 2,
  }));
}
