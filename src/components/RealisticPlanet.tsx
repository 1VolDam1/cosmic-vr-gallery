import type { ReactNode } from 'react';
import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PlanetAtmosphere } from './PlanetAtmosphere';

interface RealisticPlanetProps {
  orbitRadius: number;
  size: number;
  color: string;
  emissiveColor: string;
  name: string;
  description: string;
  rotationSpeed: number;
  hasRings?: boolean;
  ringColor?: string;
  orbitDirection?: 1 | -1;
  spinDirection?: 1 | -1;
  orbitSpeed?: number;
  orbitPhase?: number;
  orbitYOffset?: number;
  children?: ReactNode;
  onSelect: (planet: { name: string; description: string; color: string }) => void;
  timeSpeed?: number;
}

// Генерация процедурной текстуры планеты
function createPlanetTexture(
  name: string,
  baseColor: string,
  width = 512,
  height = 256
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const baseHex = new THREE.Color(baseColor);
  const hsl = { h: 0, s: 0, l: 0 };
  baseHex.getHSL(hsl);

  // Фон
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, new THREE.Color().setHSL(hsl.h, hsl.s, Math.min(hsl.l + 0.2, 0.9)).getStyle());
  gradient.addColorStop(0.5, baseHex.getStyle());
  gradient.addColorStop(1, new THREE.Color().setHSL(hsl.h, hsl.s, Math.max(hsl.l - 0.15, 0.1)).getStyle());
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Уникальные детали для каждой планеты
  if (name === 'Меркурий') {
    // Меркурий: кратеры разного размера, скалистая поверхность
    // Большие кратеры
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = Math.random() * 15 + 8;
      
      // Тень кратера
      const shadowGrad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      shadowGrad.addColorStop(0, 'rgba(40, 30, 20, 0.7)');
      shadowGrad.addColorStop(0.6, 'rgba(60, 45, 30, 0.4)');
      shadowGrad.addColorStop(1, 'rgba(80, 60, 40, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Центральный пик
      ctx.fillStyle = 'rgba(120, 90, 60, 0.6)';
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Средние кратеры
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = Math.random() * 5 + 2;
      ctx.fillStyle = `rgba(50, 35, 25, ${Math.random() * 0.5 + 0.2})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Мелкие кратеры
    for (let i = 0; i < 600; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const radius = Math.random() * 2 + 0.5;
      ctx.fillStyle = `rgba(70, 50, 35, ${Math.random() * 0.4 + 0.1})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Скалы и хребты
    for (let i = 0; i < 100; i++) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      const length = Math.random() * 40 + 20;
      const angle = Math.random() * Math.PI * 2;
      
      ctx.strokeStyle = `rgba(90, 65, 45, ${Math.random() * 0.3 + 0.2})`;
      ctx.lineWidth = Math.random() * 2 + 1;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(
        startX + Math.cos(angle) * length,
        startY + Math.sin(angle) * length
      );
      ctx.stroke();
    }
  } else if (name === 'Венера') {
    // Венера: густые серно-кислотные облака, вихри, полосы
    // Основные облачные полосы
    for (let y = 0; y < height; y += 8) {
      const intensity = 180 + Math.sin(y * 0.2) * 40;
      const alpha = 0.3 + Math.random() * 0.3;
      ctx.fillStyle = `rgba(${intensity + 40}, ${intensity}, ${intensity - 60}, ${alpha})`;
      ctx.fillRect(0, y, width, 8);
    }
    
    // Густые облачные структуры
    for (let i = 0; i < 150; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const w = 80 + Math.random() * 150;
      const h = 10 + Math.random() * 25;
      
      const cloudGrad = ctx.createLinearGradient(x, y, x + w, y);
      cloudGrad.addColorStop(0, 'rgba(255, 220, 150, 0)');
      cloudGrad.addColorStop(0.3, `rgba(255, ${200 + Math.random() * 30}, ${120 + Math.random() * 40}, 0.5)`);
      cloudGrad.addColorStop(0.7, `rgba(255, ${200 + Math.random() * 30}, ${120 + Math.random() * 40}, 0.5)`);
      cloudGrad.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.fillRect(x, y, w, h);
    }
    
    // Вихри и закрутки
    for (let i = 0; i < 40; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const radius = 15 + Math.random() * 30;
      
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.random() * Math.PI);
      
      const vortexGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      vortexGrad.addColorStop(0, 'rgba(255, 240, 180, 0.4)');
      vortexGrad.addColorStop(0.5, 'rgba(240, 200, 140, 0.3)');
      vortexGrad.addColorStop(1, 'rgba(220, 180, 120, 0)');
      ctx.fillStyle = vortexGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    
    // Тёмные области
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      ctx.fillStyle = `rgba(180, 140, 80, ${Math.random() * 0.2 + 0.1})`;
      ctx.beginPath();
      ctx.arc(x, y, 20 + Math.random() * 40, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'Земля') {
    // Земля: океаны, континенты, облака, полярные шапки
    // Глубокий океан с вариациями
    const oceanGradient = ctx.createLinearGradient(0, 0, 0, height);
    oceanGradient.addColorStop(0, '#0a2a5a');
    oceanGradient.addColorStop(0.3, '#1a4a7a');
    oceanGradient.addColorStop(0.5, '#2a5a8a');
    oceanGradient.addColorStop(0.7, '#1a4a7a');
    oceanGradient.addColorStop(1, '#0a2a5a');
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, 0, width, height);
    
    // Текстура океана
    for (let i = 0; i < 300; i++) {
      ctx.fillStyle = `rgba(${30 + Math.random() * 40}, ${70 + Math.random() * 50}, ${120 + Math.random() * 40}, 0.3)`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 2 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Реалистичные континенты
    const continents = [
      // Северная Америка
      { x: 0.12, y: 0.25, w: 0.15, h: 0.3, color: '#3a6a2a', type: 'forest' },
      // Южная Америка
      { x: 0.2, y: 0.55, w: 0.08, h: 0.35, color: '#4a7a3a', type: 'forest' },
      // Европа
      { x: 0.45, y: 0.2, w: 0.08, h: 0.15, color: '#5a8a4a', type: 'mixed' },
      // Африка
      { x: 0.48, y: 0.4, w: 0.12, h: 0.35, color: '#8a7a3a', type: 'desert' },
      // Азия
      { x: 0.6, y: 0.2, w: 0.25, h: 0.35, color: '#4a7a3a', type: 'mixed' },
      // Австралия
      { x: 0.75, y: 0.65, w: 0.1, h: 0.12, color: '#9a7a4a', type: 'desert' },
      // Антарктида
      { x: 0.5, y: 0.92, w: 0.3, h: 0.08, color: '#e0e5f0', type: 'ice' },
      // Гренландия
      { x: 0.32, y: 0.1, w: 0.06, h: 0.08, color: '#e0e5f0', type: 'ice' },
    ];

    continents.forEach((c) => {
      // Базовая форма континента
      ctx.fillStyle = c.color;
      for (let i = 0; i < 30; i++) {
        const blobX = c.x * width + Math.random() * c.w * width;
        const blobY = c.y * height + Math.random() * c.h * height;
        const blobRadius = 12 + Math.random() * 20;
        ctx.beginPath();
        ctx.arc(blobX, blobY, blobRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Детали в зависимости от типа
      if (c.type === 'forest') {
        // Леса и горы
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = `rgba(${40 + Math.random() * 30}, ${80 + Math.random() * 40}, ${30 + Math.random() * 20}, 0.5)`;
          ctx.beginPath();
          ctx.arc(
            c.x * width + Math.random() * c.w * width,
            c.y * height + Math.random() * c.h * height,
            5 + Math.random() * 10,
            0, Math.PI * 2
          );
          ctx.fill();
        }
      } else if (c.type === 'desert') {
        // Пустыни
        for (let i = 0; i < 15; i++) {
          ctx.fillStyle = `rgba(${180 + Math.random() * 40}, ${150 + Math.random() * 30}, ${100 + Math.random() * 30}, 0.4)`;
          ctx.beginPath();
          ctx.arc(
            c.x * width + Math.random() * c.w * width,
            c.y * height + Math.random() * c.h * height,
            8 + Math.random() * 15,
            0, Math.PI * 2
          );
          ctx.fill();
        }
      } else if (c.type === 'mixed') {
        // Смешанные регионы
        for (let i = 0; i < 25; i++) {
          const mixColor = Math.random() > 0.5 ? 
            `rgba(${60 + Math.random() * 30}, ${90 + Math.random() * 40}, ${40 + Math.random() * 20}, 0.4)` :
            `rgba(${150 + Math.random() * 40}, ${130 + Math.random() * 30}, ${90 + Math.random() * 30}, 0.3)`;
          ctx.fillStyle = mixColor;
          ctx.beginPath();
          ctx.arc(
            c.x * width + Math.random() * c.w * width,
            c.y * height + Math.random() * c.h * height,
            6 + Math.random() * 12,
            0, Math.PI * 2
          );
          ctx.fill();
        }
      }
    });

    // Горные хребты
    const mountainRanges = [
      { x: 0.65, y: 0.3, length: 80, angle: Math.PI * 0.3 }, // Гималаи
      { x: 0.2, y: 0.3, length: 60, angle: Math.PI * 0.5 }, // Скалистые горы
      { x: 0.22, y: 0.6, length: 100, angle: Math.PI * 0.6 }, // Анды
    ];
    
    mountainRanges.forEach(range => {
      ctx.strokeStyle = 'rgba(120, 100, 80, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const startX = range.x * width;
      const startY = range.y * height;
      ctx.moveTo(startX, startY);
      for (let i = 1; i <= 10; i++) {
        const t = i / 10;
        ctx.lineTo(
          startX + Math.cos(range.angle) * range.length * t + (Math.random() - 0.5) * 10,
          startY + Math.sin(range.angle) * range.length * t + (Math.random() - 0.5) * 10
        );
      }
      ctx.stroke();
    });

    // Ледяные полярные шапки
    const iceGradientNorth = ctx.createLinearGradient(0, 0, 0, 25);
    iceGradientNorth.addColorStop(0, 'rgba(250, 255, 255, 1)');
    iceGradientNorth.addColorStop(1, 'rgba(220, 240, 255, 0.7)');
    ctx.fillStyle = iceGradientNorth;
    ctx.fillRect(0, 0, width, 25);
    
    const iceGradientSouth = ctx.createLinearGradient(0, height - 25, 0, height);
    iceGradientSouth.addColorStop(0, 'rgba(220, 240, 255, 0.7)');
    iceGradientSouth.addColorStop(1, 'rgba(250, 255, 255, 1)');
    ctx.fillStyle = iceGradientSouth;
    ctx.fillRect(0, height - 25, width, 25);

    // Облака
    for (let i = 0; i < 100; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const cr = 8 + Math.random() * 20;
      
      const cloudGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      cloudGrad.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      cloudGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'Марс') {
    // Марс: красная пустыня, каньоны, вулканы, полярные шапки
    // Базовый градиент
    const marsGradient = ctx.createLinearGradient(0, 0, 0, height);
    marsGradient.addColorStop(0, '#8a3a1a');
    marsGradient.addColorStop(0.3, '#b85530');
    marsGradient.addColorStop(0.5, '#c86840');
    marsGradient.addColorStop(0.7, '#b85530');
    marsGradient.addColorStop(1, '#8a3a1a');
    ctx.fillStyle = marsGradient;
    ctx.fillRect(0, 0, width, height);
    
    // Текстура поверхности
    for (let i = 0; i < 800; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const r = Math.random() * 4 + 1;
      const shade = Math.random();
      ctx.fillStyle = shade > 0.6
        ? `rgba(${140 + Math.random() * 60}, ${70 + Math.random() * 40}, ${40 + Math.random() * 30}, 0.4)`
        : `rgba(${80 + Math.random() * 40}, ${40 + Math.random() * 20}, ${20 + Math.random() * 15}, 0.3)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Большие кратеры
    for (let i = 0; i < 30; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const cr = 8 + Math.random() * 15;
      
      const craterGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      craterGrad.addColorStop(0, 'rgba(60, 30, 15, 0.6)');
      craterGrad.addColorStop(0.7, 'rgba(100, 50, 30, 0.4)');
      craterGrad.addColorStop(1, 'rgba(150, 80, 50, 0)');
      ctx.fillStyle = craterGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Олимп (большой вулкан)
    const olympusX = width * 0.3;
    const olympusY = height * 0.4;
    const olympusGrad = ctx.createRadialGradient(olympusX, olympusY, 0, olympusX, olympusY, 40);
    olympusGrad.addColorStop(0, 'rgba(200, 120, 80, 0.8)');
    olympusGrad.addColorStop(0.5, 'rgba(180, 100, 60, 0.5)');
    olympusGrad.addColorStop(1, 'rgba(160, 80, 50, 0)');
    ctx.fillStyle = olympusGrad;
    ctx.beginPath();
    ctx.arc(olympusX, olympusY, 40, 0, Math.PI * 2);
    ctx.fill();
    
    // Долина Маринер (огромный каньон)
    ctx.strokeStyle = 'rgba(50, 20, 10, 0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.5);
    ctx.bezierCurveTo(
      width * 0.4, height * 0.45,
      width * 0.6, height * 0.55,
      width * 0.8, height * 0.5
    );
    ctx.stroke();
    
    // Мелкие каньоны
    for (let i = 0; i < 20; i++) {
      ctx.strokeStyle = `rgba(70, 30, 15, ${Math.random() * 0.4 + 0.2})`;
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(
        startX + (Math.random() - 0.5) * 60,
        startY + (Math.random() - 0.5) * 40,
        startX + (Math.random() - 0.5) * 80,
        startY + (Math.random() - 0.5) * 60,
        startX + (Math.random() - 0.5) * 100,
        startY + (Math.random() - 0.5) * 80
      );
      ctx.stroke();
    }
    
    // Северная полярная шапка
    const iceNorthGrad = ctx.createLinearGradient(0, 0, 0, 30);
    iceNorthGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    iceNorthGrad.addColorStop(1, 'rgba(240, 240, 250, 0.3)');
    ctx.fillStyle = iceNorthGrad;
    ctx.fillRect(0, 0, width, 30);
    
    // Южная полярная шапка
    const iceSouthGrad = ctx.createLinearGradient(0, height - 30, 0, height);
    iceSouthGrad.addColorStop(0, 'rgba(240, 240, 250, 0.3)');
    iceSouthGrad.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = iceSouthGrad;
    ctx.fillRect(0, height - 30, width, 30);
  } else if (name === 'Юпитер') {
    // Юпитер: контрастные полосы, Большое красное пятно, вихри
    const bands = [
      { y: 0.0, h: 0.08, color: [180, 140, 100] },
      { y: 0.08, h: 0.07, color: [220, 180, 130] },
      { y: 0.15, h: 0.08, color: [160, 120, 85] },
      { y: 0.23, h: 0.09, color: [240, 200, 150] },
      { y: 0.32, h: 0.07, color: [170, 130, 90] },
      { y: 0.39, h: 0.1, color: [230, 190, 140] },
      { y: 0.49, h: 0.08, color: [150, 110, 75] },
      { y: 0.57, h: 0.09, color: [220, 180, 130] },
      { y: 0.66, h: 0.07, color: [165, 125, 85] },
      { y: 0.73, h: 0.1, color: [235, 195, 145] },
      { y: 0.83, h: 0.08, color: [175, 135, 95] },
      { y: 0.91, h: 0.09, color: [210, 170, 120] },
    ];

    bands.forEach((band) => {
      const g = ctx.createLinearGradient(0, band.y * height, 0, (band.y + band.h) * height);
      g.addColorStop(0, `rgb(${band.color[0] + 15}, ${band.color[1] + 10}, ${band.color[2] + 5})`);
      g.addColorStop(0.5, `rgb(${band.color[0]}, ${band.color[1]}, ${band.color[2]})`);
      g.addColorStop(1, `rgb(${band.color[0] - 15}, ${band.color[1] - 10}, ${band.color[2] - 5})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y * height, width, band.h * height);
    });
    
    // Турбулентность между полосами
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const w = 30 + Math.random() * 80;
      const h = 3 + Math.random() * 8;
      
      ctx.fillStyle = `rgba(${180 + Math.random() * 40}, ${140 + Math.random() * 40}, ${100 + Math.random() * 40}, ${0.2 + Math.random() * 0.3})`;
      ctx.fillRect(x, y, w, h);
    }

    // Большое красное пятно (детальное)
    const spotX = width * 0.75;
    const spotY = height * 0.55;
    
    // Внешнее свечение
    const outerGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, 45);
    outerGrad.addColorStop(0, 'rgba(180, 60, 30, 0.8)');
    outerGrad.addColorStop(0.6, 'rgba(200, 80, 50, 0.5)');
    outerGrad.addColorStop(1, 'rgba(220, 100, 70, 0)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 45, 30, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ядро пятна
    const coreGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, 25);
    coreGrad.addColorStop(0, 'rgba(160, 50, 20, 1)');
    coreGrad.addColorStop(0.7, 'rgba(190, 70, 40, 0.9)');
    coreGrad.addColorStop(1, 'rgba(210, 90, 60, 0.6)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 25, 18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Вихри вокруг пятна
    ctx.strokeStyle = 'rgba(220, 120, 80, 0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 35 + Math.random() * 10;
      ctx.beginPath();
      ctx.arc(
        spotX + Math.cos(angle) * radius,
        spotY + Math.sin(angle) * radius * 0.7,
        5 + Math.random() * 8,
        0, Math.PI * 2
      );
      ctx.stroke();
    }

    // Малые штормы и вихри
    for (let i = 0; i < 100; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.random() * Math.PI);
      
      const stormGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
      stormGrad.addColorStop(0, `rgba(${200 + Math.random() * 40}, ${150 + Math.random() * 50}, ${100 + Math.random() * 40}, 0.5)`);
      stormGrad.addColorStop(1, 'rgba(180, 140, 100, 0)');
      ctx.fillStyle = stormGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 + Math.random() * 15, 4 + Math.random() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (name === 'Сатурн') {
    // Сатурн: бледно-жёлтые полосы с тонкими деталями
    const bands = [
      { y: 0.0, h: 0.1, color: [220, 200, 160] },
      { y: 0.1, h: 0.08, color: [200, 180, 140] },
      { y: 0.18, h: 0.1, color: [230, 210, 170] },
      { y: 0.28, h: 0.09, color: [210, 190, 150] },
      { y: 0.37, h: 0.11, color: [225, 205, 165] },
      { y: 0.48, h: 0.08, color: [195, 175, 135] },
      { y: 0.56, h: 0.1, color: [235, 215, 175] },
      { y: 0.66, h: 0.09, color: [205, 185, 145] },
      { y: 0.75, h: 0.1, color: [220, 200, 160] },
      { y: 0.85, h: 0.08, color: [215, 195, 155] },
      { y: 0.93, h: 0.07, color: [230, 210, 170] },
    ];

    bands.forEach((band) => {
      const g = ctx.createLinearGradient(0, band.y * height, 0, (band.y + band.h) * height);
      g.addColorStop(0, `rgb(${band.color[0] + 10}, ${band.color[1] + 10}, ${band.color[2] + 10})`);
      g.addColorStop(0.5, `rgb(${band.color[0]}, ${band.color[1]}, ${band.color[2]})`);
      g.addColorStop(1, `rgb(${band.color[0] - 10}, ${band.color[1] - 10}, ${band.color[2] - 10})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, band.y * height, width, band.h * height);
    });
    
    // Тонкие детали полос
    for (let y = 0; y < height; y += 4) {
      ctx.fillStyle = `rgba(${210 + Math.random() * 30}, ${190 + Math.random() * 30}, ${150 + Math.random() * 30}, 0.2)`;
      ctx.fillRect(0, y, width, 2);
    }
    
    // Штормы и завихрения
    for (let i = 0; i < 60; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.random() * Math.PI);
      
      const stormGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
      stormGrad.addColorStop(0, `rgba(${230 + Math.random() * 25}, ${210 + Math.random() * 25}, ${170 + Math.random() * 25}, 0.4)`);
      stormGrad.addColorStop(1, 'rgba(220, 200, 160, 0)');
      ctx.fillStyle = stormGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10 + Math.random() * 20, 5 + Math.random() * 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    
    // Тёмные области
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = `rgba(180, 160, 120, ${Math.random() * 0.2 + 0.1})`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 15 + Math.random() * 30, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'Уран') {
    // Уран: монотонно-циановый с тонкими атмосферными деталями
    const uranGradient = ctx.createLinearGradient(0, 0, 0, height);
    uranGradient.addColorStop(0, '#6fc0d8');
    uranGradient.addColorStop(0.3, '#8fd4e8');
    uranGradient.addColorStop(0.5, '#a8e0f0');
    uranGradient.addColorStop(0.7, '#8fd4e8');
    uranGradient.addColorStop(1, '#6fc0d8');
    ctx.fillStyle = uranGradient;
    ctx.fillRect(0, 0, width, height);
    
    // Слабые горизонтальные полосы
    for (let y = 0; y < height; y += 12) {
      const alpha = 0.1 + Math.sin(y * 0.15) * 0.1;
      ctx.fillStyle = `rgba(${140 + Math.random() * 40}, ${210 + Math.random() * 30}, ${235 + Math.random() * 20}, ${alpha})`;
      ctx.fillRect(0, y, width, 6);
    }
    
    // Облачные структуры
    for (let i = 0; i < 40; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const cr = 12 + Math.random() * 25;
      
      const cloudGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      cloudGrad.addColorStop(0, 'rgba(200, 240, 250, 0.35)');
      cloudGrad.addColorStop(1, 'rgba(160, 220, 240, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Тёмные пятна
    for (let i = 0; i < 10; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const cr = 8 + Math.random() * 15;
      
      ctx.fillStyle = `rgba(100, 180, 200, ${Math.random() * 0.2 + 0.1})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'Нептун') {
    // Нептун: глубокий синий с яркими штормами
    const nepGradient = ctx.createLinearGradient(0, 0, 0, height);
    nepGradient.addColorStop(0, '#1a3a90');
    nepGradient.addColorStop(0.3, '#2a4aa8');
    nepGradient.addColorStop(0.5, '#3b5fc0');
    nepGradient.addColorStop(0.7, '#2a4aa8');
    nepGradient.addColorStop(1, '#1a3a90');
    ctx.fillStyle = nepGradient;
    ctx.fillRect(0, 0, width, height);
    
    // Горизонтальные полосы
    for (let y = 0; y < height; y += 10) {
      const alpha = 0.2 + Math.sin(y * 0.2) * 0.15;
      ctx.fillStyle = `rgba(${80 + Math.random() * 40}, ${130 + Math.random() * 50}, ${200 + Math.random() * 40}, ${alpha})`;
      ctx.fillRect(0, y, width, 5);
    }
    
    // Большое тёмное пятно (детальное)
    const darkSpotX = width * 0.7;
    const darkSpotY = height * 0.45;
    
    // Внешняя часть
    const outerDarkGrad = ctx.createRadialGradient(darkSpotX, darkSpotY, 0, darkSpotX, darkSpotY, 30);
    outerDarkGrad.addColorStop(0, 'rgba(20, 40, 100, 0.8)');
    outerDarkGrad.addColorStop(0.7, 'rgba(30, 50, 120, 0.5)');
    outerDarkGrad.addColorStop(1, 'rgba(40, 70, 150, 0)');
    ctx.fillStyle = outerDarkGrad;
    ctx.beginPath();
    ctx.ellipse(darkSpotX, darkSpotY, 30, 18, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ядро пятна
    const coreDarkGrad = ctx.createRadialGradient(darkSpotX, darkSpotY, 0, darkSpotX, darkSpotY, 15);
    coreDarkGrad.addColorStop(0, 'rgba(10, 25, 80, 1)');
    coreDarkGrad.addColorStop(1, 'rgba(20, 40, 100, 0.7)');
    ctx.fillStyle = coreDarkGrad;
    ctx.beginPath();
    ctx.ellipse(darkSpotX, darkSpotY, 15, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // Яркие облака и штормы
    for (let i = 0; i < 80; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const cr = 6 + Math.random() * 20;
      
      const cloudGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      cloudGrad.addColorStop(0, `rgba(${140 + Math.random() * 60}, ${170 + Math.random() * 60}, ${220 + Math.random() * 35}, 0.5)`);
      cloudGrad.addColorStop(1, 'rgba(100, 150, 220, 0)');
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Вихри
    for (let i = 0; i < 30; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.random() * Math.PI);
      
      ctx.fillStyle = `rgba(${120 + Math.random() * 80}, ${160 + Math.random() * 70}, ${210 + Math.random() * 45}, 0.4)`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 + Math.random() * 15, 4 + Math.random() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function RealisticPlanet({
  orbitRadius,
  size,
  color,
  emissiveColor,
  name,
  description,
  rotationSpeed,
  hasRings = false,
  ringColor = '#ffcc66',
  orbitDirection = 1,
  spinDirection = 1,
  orbitSpeed = 0.15,
  orbitPhase = 0,
  orbitYOffset = 0,
  children,
  onSelect,
  timeSpeed = 1,
}: RealisticPlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);

  const texture = useMemo(() => createPlanetTexture(name, color), [name, color]);

  useFrame((state, delta) => {
    const speed = orbitSpeed * orbitDirection * timeSpeed;
    const angle = state.clock.elapsedTime * speed + orbitPhase;

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * rotationSpeed * spinDirection * timeSpeed;
    }
    
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angle) * orbitRadius,
        orbitYOffset + Math.sin(state.clock.elapsedTime * 0.3 + orbitPhase) * 0.15,
        Math.sin(angle) * orbitRadius
      );
    }
    
    if (ringRef.current && active) {
      ringRef.current.rotation.z += delta * 2;
    }
  });

  const handleClick = () => {
    setActive(!active);
    onSelect({ name, description, color });
  };

  const scale = hovered ? size * 1.2 : size;

  // Определяем тип планеты для визуальных эффектов
  const isGasGiant = ['Юпитер', 'Сатурн', 'Уран', 'Нептун'].includes(name);

  return (
    <group ref={groupRef} userData={{ planetName: name }}>
      {/* Подсветка планеты при наведении */}
      {hovered && (
        <>
          <pointLight
            color={color}
            intensity={3}
            distance={size * 8}
            decay={1.5}
          />
          {/* Внешнее свечение */}
          <mesh scale={scale * 1.5}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.15}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh scale={scale * 1.8}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.08}
              side={THREE.BackSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Основная планета с текстурой */}
      <mesh
        ref={meshRef}
        scale={scale}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onClick={handleClick}
      >
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          color={color}
          emissiveMap={texture}
          emissive={hovered ? '#ffffff' : emissiveColor}
          emissiveIntensity={hovered ? 1.0 : 0.02}
          metalness={isGasGiant ? 0.05 : 0.3}
          roughness={hovered ? 0.4 : 0.7}
          bumpScale={hovered ? 0.08 : 0.05}
          toneMapped={!hovered}
        />
      </mesh>

      {/* Полярные шапки для газовых гигантов */}
      {isGasGiant && (
        <>
          <mesh position={[0, 0.95 * scale, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 32]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.4}
            />
          </mesh>
          <mesh position={[0, -0.95 * scale, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.3, 32]} />
            <meshBasicMaterial
              color="#eef0ff"
              transparent
              opacity={0.4}
            />
          </mesh>
        </>
      )}

      {/* Большое красное пятно для Юпитера (отдельный меш для вращения) */}
      {name === 'Юпитер' && (
        <mesh position={[0, 0.2, 0.85]} rotation={[0, 0, 0.3]} scale={0.25}>
          <circleGeometry args={[1, 32]} />
          <meshBasicMaterial
            color="#cc4422"
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      {/* Кольца */}
      {hasRings && (
        <mesh rotation={[Math.PI * 0.4, 0, 0]}>
          <ringGeometry args={[1.4, 2.5, 128]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={0.25}
            side={THREE.DoubleSide}
            transparent
            opacity={0.8}
            roughness={0.6}
            metalness={0.2}
          />
        </mesh>
      )}

      {/* Атмосферное свечение */}
      <PlanetAtmosphere
        color={
          name === 'Земля' ? '#4488ff' :
          name === 'Венера' ? '#ffcc88' :
          name === 'Марс' ? '#ff6644' :
          name === 'Юпитер' ? '#d4a06a' :
          name === 'Сатурн' ? '#e0c878' :
          name === 'Уран' ? '#88ddff' :
          name === 'Нептун' ? '#4466ff' :
          '#8888aa'
        }
        size={scale}
        intensity={
          name === 'Земля' ? 0.5 :
          name === 'Венера' ? 0.6 :
          name === 'Марс' ? 0.25 :
          name === 'Юпитер' ? 0.35 :
          name === 'Сатурн' ? 0.3 :
          name === 'Уран' ? 0.35 :
          name === 'Нептун' ? 0.4 :
          0.2
        }
        hasClouds={name === 'Земля'}
      />

      {/* Индикатор выбора */}
      {active && (
        <mesh ref={ringRef}>
          <torusGeometry args={[1.6, 0.025, 16, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={1.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {children}
    </group>
  );
}
