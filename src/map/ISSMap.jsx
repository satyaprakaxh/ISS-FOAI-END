import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../context/ThemeContext';

// Fix leaflet marker icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom ISS icon
const issIcon = L.divIcon({
  className: '',
  html: `
    <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
      <div style="position:absolute;width:24px;height:24px;border-radius:50%;background:rgba(99,102,241,0.3);animation:pulse 2s infinite;"></div>
      <div style="
        width:32px;height:32px;
        background:linear-gradient(135deg,#6366f1,#8b5cf6);
        border-radius:50%;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 0 15px rgba(99,102,241,0.7);
        border:2px solid rgba(255,255,255,0.3);
        position:relative;z-index:1;
        font-size:16px;
      ">🛸</div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -25],
});

// Trail marker icon (small dot)
const trailIcon = (opacity) => L.divIcon({
  className: '',
  html: `<div style="width:8px;height:8px;border-radius:50%;background:rgba(99,102,241,${opacity});border:1px solid rgba(255,255,255,0.4);"></div>`,
  iconSize: [8, 8],
  iconAnchor: [4, 4],
});

// Component to re-center map when ISS moves
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function ISSMap({ currentPos, positions, autoFollow = true }) {
  const { isDark } = useTheme();
  const center = currentPos
    ? [currentPos.latitude, currentPos.longitude]
    : [0, 0];

  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const tileAttrib = isDark
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  const pathCoords = positions.map((p) => [p.latitude, p.longitude]);

  return (
    <MapContainer
      center={center}
      zoom={3}
      scrollWheelZoom={true}
      style={{ height: '100%', width: '100%', minHeight: '420px' }}
      className="rounded-2xl"
    >
      <TileLayer url={tileUrl} attribution={tileAttrib} />

      {/* Trajectory path */}
      {pathCoords.length > 1 && (
        <Polyline
          positions={pathCoords}
          pathOptions={{
            color: '#6366f1',
            weight: 2,
            opacity: 0.7,
            dashArray: '6, 4',
          }}
        />
      )}

      {/* Trail markers (previous positions) */}
      {positions.slice(0, -1).map((pos, i) => {
        const opacity = (i + 1) / positions.length;
        return (
          <Marker
            key={`trail-${i}`}
            position={[pos.latitude, pos.longitude]}
            icon={trailIcon(opacity * 0.8)}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-indigo-400">Position #{i + 1}</p>
                <p>Lat: {pos.latitude.toFixed(4)}°</p>
                <p>Lon: {pos.longitude.toFixed(4)}°</p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Current ISS position */}
      {currentPos && (
        <Marker position={center} icon={issIcon}>
          <Popup>
            <div style={{ minWidth: '160px' }}>
              <p style={{ fontWeight: 700, color: '#818cf8', marginBottom: '4px' }}>
                🛸 ISS Current Position
              </p>
              <p style={{ fontSize: '12px', marginBottom: '2px' }}>
                <strong>Lat:</strong> {currentPos.latitude.toFixed(4)}°
              </p>
              <p style={{ fontSize: '12px', marginBottom: '2px' }}>
                <strong>Lon:</strong> {currentPos.longitude.toFixed(4)}°
              </p>
              {currentPos.locationName && (
                <p style={{ fontSize: '12px', marginBottom: '2px' }}>
                  <strong>Over:</strong> {currentPos.locationName}
                </p>
              )}
              <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                {new Date(currentPos.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Auto-follow ISS */}
      {autoFollow && currentPos && <MapUpdater center={center} />}
    </MapContainer>
  );
}
