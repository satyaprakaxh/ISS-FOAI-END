import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchISSPosition, fetchAstronauts } from '../services/issService';
import { calculateSpeed, getApproxLocation } from '../utils/helpers';
import { useDashboard } from '../context/DashboardContext';

const MAX_POSITIONS = 15;
const POLL_INTERVAL = 30000; // 30 seconds

export function useISSTracker() {
  const { setIssData, setIssPositions, setIssSpeed, setAstronauts } = useDashboard();
  const [positions, setPositions] = useState([]);
  const [currentPos, setCurrentPos] = useState(null);
  const [speed, setSpeed] = useState(null);
  const [astronauts, setLocalAstronauts] = useState({ number: 0, people: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]);

  const prevPosRef = useRef(null);
  const prevTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const isFetchingRef = useRef(false);

  const fetchData = useCallback(async () => {
    const now = Date.now();
    // Use cached ISS response if last fetch was under 20 seconds ago
    if (prevTimeRef.current && now - prevTimeRef.current < 20000) {
      setLoading(false);
      return;
    }

    // Prevent duplicate concurrent requests
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      setError(null);
      const pos = await fetchISSPosition();
      const fetchTime = Date.now();

      // Calculate speed
      let spd = 27600;
      if (prevPosRef.current && prevTimeRef.current) {
        spd = calculateSpeed(prevPosRef.current, pos, fetchTime - prevTimeRef.current);
      }
      prevPosRef.current = pos;
      prevTimeRef.current = fetchTime;

      const locationName = getApproxLocation(pos.latitude, pos.longitude);
      const enriched = { ...pos, locationName };

      setCurrentPos(enriched);
      setSpeed(spd);
      setLastUpdated(new Date());
      setLoading(false);

      setPositions((prev) => {
        const updated = [...prev, enriched].slice(-MAX_POSITIONS);
        setIssPositions(updated);
        return updated;
      });

      setSpeedHistory((prev) => {
        const entry = {
          time: new Date().toLocaleTimeString('en-US', { hour12: false }),
          speed: Math.round(spd),
        };
        return [...prev, entry].slice(-30);
      });

      setIssData(enriched);
      setIssSpeed(spd);
    } catch (err) {
      setError(err.message || 'Failed to fetch ISS data');
      setLoading(false);
    } finally {
      isFetchingRef.current = false;
    }
  }, [setIssData, setIssPositions, setIssSpeed]);

  const fetchAstroData = useCallback(async () => {
    try {
      const data = await fetchAstronauts();
      setLocalAstronauts(data);
      setAstronauts(data);
    } catch {
      // Non-critical, use fallback
    }
  }, [setAstronauts]);

  const refresh = useCallback(() => {
    setLoading(true);
    // Bypass the 20s cache check on manual refresh by resetting the time ref
    prevTimeRef.current = null;
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
    fetchAstroData();

    // Ensure only one interval exists
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    intervalRef.current = setInterval(fetchData, POLL_INTERVAL);

    // Cleanup interval on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [fetchData, fetchAstroData]);

  return {
    currentPos,
    positions,
    speed,
    astronauts,
    loading,
    error,
    lastUpdated,
    speedHistory,
    refresh,
  };
}
