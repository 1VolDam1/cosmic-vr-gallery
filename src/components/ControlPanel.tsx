import { useState, useEffect } from 'react';
import { PlanetIcon } from './PlanetIcon';

interface ControlPanelProps {
  timeSpeed: number;
  onTimeSpeedChange: (speed: number) => void;
  onFocusPlanet: (planetName: string | null) => void;
  focusedPlanet: string | null;
  planets: { name: string; color: string }[];
}

export function ControlPanel({
  timeSpeed,
  onTimeSpeedChange,
  onFocusPlanet,
  focusedPlanet,
  planets,
}: ControlPanelProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const speeds = [0.1, 0.5, 1, 2, 5];

  return (
    <div
      className={`fixed left-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 transition-all duration-700 ${
        visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
      }`}
    >
      {/* Скорость времени */}
      <div
        className="p-4 rounded-2xl backdrop-blur-xl"
        style={{
          background: 'rgba(8, 12, 35, 0.88)',
          border: '1px solid rgba(100, 150, 255, 0.18)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
          <span className="text-base">⏱️</span>
          <span className="text-white text-xs font-semibold tracking-wide uppercase">Время</span>
        </div>
        <div className="flex flex-col gap-1.5">
          {speeds.map((speed) => (
            <button
              key={speed}
              onClick={() => onTimeSpeedChange(speed)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                timeSpeed === speed
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      {/* Планеты */}
      <div
        className="p-4 rounded-2xl backdrop-blur-xl"
        style={{
          background: 'rgba(8, 12, 35, 0.88)',
          border: '1px solid rgba(100, 150, 255, 0.18)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
          <span className="text-base">🎯</span>
          <span className="text-white text-xs font-semibold tracking-wide uppercase">Фокус</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {/* Обзор всей системы */}
          <button
            onClick={() => onFocusPlanet(null)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-all duration-300 text-left flex items-center gap-3 ${
              focusedPlanet === null
                ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-white border border-amber-500/30'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            <span className="text-lg leading-none">☀️</span>
            <span>Вся система</span>
            {focusedPlanet === null && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>

          {/* Каждая планета */}
          {planets.map((planet) => (
            <button
              key={planet.name}
              onClick={() => onFocusPlanet(planet.name)}
              className={`group px-3 py-2 rounded-xl text-xs font-medium transition-all duration-300 text-left flex items-center gap-3 border ${
                focusedPlanet === planet.name
                  ? 'text-white'
                  : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border-transparent'
              }`}
              style={
                focusedPlanet === planet.name
                  ? {
                      background: `linear-gradient(135deg, ${planet.color}25, ${planet.color}0a)`,
                      borderColor: `${planet.color}55`,
                      boxShadow: `0 0 18px ${planet.color}35`,
                    }
                  : {}
              }
            >
              {/* Иконка планеты */}
              <span className="flex-shrink-0 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">
                <PlanetIcon name={planet.name} size={30} />
              </span>
              <span className="font-medium">{planet.name}</span>
              {/* Индикатор активности */}
              <span
                className="ml-auto w-2 h-2 rounded-full flex-shrink-0 transition-all duration-300"
                style={{
                  backgroundColor: focusedPlanet === planet.name ? planet.color : `${planet.color}50`,
                  boxShadow: focusedPlanet === planet.name ? `0 0 8px ${planet.color}` : 'none',
                  transform: focusedPlanet === planet.name ? 'scale(1.4)' : 'scale(1)',
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
