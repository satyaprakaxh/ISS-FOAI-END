import { useTheme } from '../context/ThemeContext';
import { generateStars } from '../utils/helpers';
import { useMemo } from 'react';

const STARS = generateStars(80);

export default function StarField() {
  const { isDark } = useTheme();
  if (!isDark) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {STARS.map((s) => (
        <div
          key={s.id}
          className="absolute rounded-full bg-white opacity-60"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
