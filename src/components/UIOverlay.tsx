import { useState, useEffect, useCallback } from 'react';

interface UIOverlayProps {
  selectedPlanet: { name: string; description: string; color: string } | null;
  onReset: () => void;
  onStartVR: () => void;
  vrSupported: boolean;
  vrStarted: boolean;
  isPresenting: boolean;
}

export function UIOverlay({
  selectedPlanet,
  onReset,
  onStartVR,
  vrSupported,
  vrStarted,
  isPresenting,
}: UIOverlayProps) {
  const [loaded, setLoaded] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 300);
    setTimeout(() => setShowHint(false), 8000);
  }, []);

  const handleCloseInfo = useCallback(() => {
    onReset();
  }, [onReset]);

  return (
    <>
      {/* Top bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 transition-all duration-1000 ${
          loaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}
        style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, transparent 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-lg">
            🌌
          </div>
          <div>
            <h1 className="text-white text-lg font-bold tracking-wide">
              VR Космическая Галерея
            </h1>
            <p className="text-gray-400 text-xs tracking-wider uppercase">
              WebXR Experience
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isPresenting && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/20 border border-green-500/30">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-sm font-medium">VR Active</span>
            </div>
          )}

          {vrSupported && !vrStarted && !isPresenting && (
            <button
              onClick={onStartVR}
              className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-105 active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Войти в VR
            </button>
          )}
        </div>
      </div>

      {/* Planet info panel */}
      {selectedPlanet && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-xl w-full mx-4 transition-all duration-500"
          style={{
            background: 'linear-gradient(135deg, rgba(15,10,40,0.98) 0%, rgba(10,20,50,0.98) 100%)',
            backdropFilter: 'blur(20px)',
            border: `1px solid ${selectedPlanet.color}60`,
            borderRadius: '24px',
            padding: '28px',
            boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 40px ${selectedPlanet.color}30, inset 0 1px 0 rgba(255,255,255,0.1)`,
          }}
        >
          <div className="flex items-start gap-5">
            <div
              className="w-16 h-16 rounded-2xl flex-shrink-0 flex items-center justify-center text-3xl shadow-2xl animate-pulse"
              style={{
                background: `radial-gradient(circle at 30% 30%, ${selectedPlanet.color}60, ${selectedPlanet.color}20, transparent)`,
                border: `2px solid ${selectedPlanet.color}80`,
                boxShadow: `0 0 30px ${selectedPlanet.color}50, inset 0 0 20px ${selectedPlanet.color}30`,
              }}
            >
              {selectedPlanet.name === 'Меркурий' && '☿️'}
              {selectedPlanet.name === 'Венера' && '♀️'}
              {selectedPlanet.name === 'Земля' && '🌍'}
              {selectedPlanet.name === 'Марс' && '♂️'}
              {selectedPlanet.name === 'Юпитер' && '♃'}
              {selectedPlanet.name === 'Сатурн' && '🪐'}
              {selectedPlanet.name === 'Уран' && '♅'}
              {selectedPlanet.name === 'Нептун' && '♆'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-white text-2xl font-bold" style={{ textShadow: `0 0 20px ${selectedPlanet.color}` }}>
                  {selectedPlanet.name}
                </h3>
                <div
                  className="w-3 h-3 rounded-full animate-ping"
                  style={{ backgroundColor: selectedPlanet.color }}
                />
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                {selectedPlanet.description}
              </p>
              <div className="flex items-center gap-4 text-xs">
                <div
                  className="px-3 py-1.5 rounded-lg"
                  style={{ background: `${selectedPlanet.color}20`, border: `1px solid ${selectedPlanet.color}40` }}
                >
                  <span className="text-gray-400">Тип: </span>
                  <span className="text-white font-medium">
                    {['Меркурий', 'Венера', 'Земля', 'Марс'].includes(selectedPlanet.name) ? '🪨 Каменистая' : '💨 Газовый гигант'}
                  </span>
                </div>
                <div
                  className="px-3 py-1.5 rounded-lg"
                  style={{ background: `${selectedPlanet.color}20`, border: `1px solid ${selectedPlanet.color}40` }}
                >
                  <span className="text-gray-400">Статус: </span>
                  <span className="text-green-400 font-medium">● Выбрана</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleCloseInfo}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-500/30 flex items-center justify-center text-white transition-all duration-300 flex-shrink-0 hover:scale-110"
              style={{ boxShadow: '0 0 15px rgba(255,255,255,0.1)' }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Bottom hint */}
      {!selectedPlanet && loaded && (
        <div
          className="fixed bottom-6 right-6 z-40 px-4 py-3 rounded-xl"
          style={{
            background: 'rgba(10,15,40,0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(100,100,255,0.15)',
          }}
        >
          <p className="text-gray-400 text-xs">🖱️ Вращайте камеру мышью</p>
          <p className="text-gray-400 text-xs mt-1">📜 Прокрутка для зума</p>
          <p className="text-gray-400 text-xs mt-1">👆 Кликните на планету</p>
        </div>
      )}

      {/* Loading overlay */}
      {!loaded && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full border-4 border-purple-500/30 border-t-purple-500 animate-spin" />
            <h2 className="text-white text-2xl font-bold mb-2">Загрузка Галактики...</h2>
            <p className="text-gray-400 text-sm">Инициализация WebXR</p>
          </div>
        </div>
      )}

      {/* VR not supported */}
      {!vrSupported && !isPresenting && loaded && (
        <div
          className="fixed bottom-6 left-6 z-40 px-4 py-3 rounded-xl"
          style={{
            background: 'rgba(10,15,40,0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,150,50,0.2)',
          }}
        >
          <p className="text-orange-300 text-xs">⚠️ WebXR не поддерживается в вашем браузере</p>
          <p className="text-gray-500 text-xs mt-1">3D-режим работает, VR требует Chrome + VR-шлем</p>
        </div>
      )}

      {/* Hint */}
      {showHint && !selectedPlanet && loaded && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 transition-opacity duration-1000">
          <div
            className="px-6 py-3 rounded-2xl"
            style={{
              background: 'rgba(10,15,40,0.7)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(100,100,255,0.15)',
            }}
          >
            <p className="text-blue-300 text-sm font-medium animate-pulse">
              ✨ Кликните на любую планету чтобы узнать больше
            </p>
          </div>
        </div>
      )}
    </>
  );
}
