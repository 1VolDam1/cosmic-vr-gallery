import { useMemo } from 'react';

interface PlanetIconProps {
  name: string;
  size?: number;
}

export function PlanetIcon({ name, size = 36 }: PlanetIconProps) {
  // Каждая планета — Canvas-рисунок, уникальный и детальный
  const dataUrl = useMemo(() => {
    const canvas = document.createElement('canvas');
    // Высокое разрешение для чётких иконок (4x от целевого 128px)
    const s = 512;
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext('2d')!;
    // Включаем сглаживание
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // Масштабируем все координаты с 128px-системы на 512px
    const SCALE = s / 128;
    ctx.scale(SCALE, SCALE);
    
    // Все координаты ниже — в логической системе 128x128
    const W = 128; // логическая ширина
    const cx = 64;
    const cy = 64;
    const r = 50;

    ctx.clearRect(0, 0, W, W);

    if (name === 'Меркурий') {
      // Серо-коричневый с кратерами
      const bg = ctx.createRadialGradient(cx - 15, cy - 15, 5, cx, cy, r);
      bg.addColorStop(0, '#d0c0a8');
      bg.addColorStop(0.5, '#9a8a7a');
      bg.addColorStop(1, '#5a4a3a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Большие кратеры
      const craters = [
        { x: 42, y: 38, r: 12 }, { x: 80, y: 52, r: 8 }, { x: 55, y: 80, r: 10 },
        { x: 35, y: 70, r: 7 }, { x: 75, y: 80, r: 6 }, { x: 88, y: 35, r: 9 },
        { x: 50, y: 45, r: 5 }, { x: 30, y: 50, r: 6 },
      ];
      craters.forEach(c => {
        const cg = ctx.createRadialGradient(c.x - 2, c.y - 2, 1, c.x, c.y, c.r);
        cg.addColorStop(0, 'rgba(40,30,20,0.8)');
        cg.addColorStop(0.6, 'rgba(70,55,40,0.5)');
        cg.addColorStop(1, 'rgba(100,80,60,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        // Ободок кратера
        ctx.strokeStyle = 'rgba(180,160,130,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Мелкие кратеры
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * (r - 6);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        const pr = 1.5 + Math.random() * 4;
        ctx.fillStyle = `rgba(50,35,25,${0.3 + Math.random() * 0.4})`;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (name === 'Венера') {
      // Жёлто-оранжевые облака
      const bg = ctx.createRadialGradient(cx - 18, cy - 18, 8, cx, cy, r);
      bg.addColorStop(0, '#fff8e0');
      bg.addColorStop(0.4, '#f0d080');
      bg.addColorStop(0.8, '#d4a050');
      bg.addColorStop(1, '#9a6020');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Облачные полосы
      const bands = [
        { y: 25, opacity: 0.35, color: 'rgba(255,240,200' },
        { y: 38, opacity: 0.3, color: 'rgba(200,160,80' },
        { y: 52, opacity: 0.4, color: 'rgba(255,245,210' },
        { y: 65, opacity: 0.28, color: 'rgba(190,150,70' },
        { y: 78, opacity: 0.35, color: 'rgba(255,240,200' },
        { y: 90, opacity: 0.25, color: 'rgba(200,160,80' },
      ];
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      bands.forEach(b => {
        ctx.fillStyle = `${b.color},${b.opacity})`;
        ctx.fillRect(0, b.y, W, 10);
      });
      // Вихри
      for (let i = 0; i < 8; i++) {
        const wx = 20 + Math.random() * 88;
        const wy = 20 + Math.random() * 88;
        const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, 20);
        wg.addColorStop(0, 'rgba(255,250,220,0.35)');
        wg.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 20, 10, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

    } else if (name === 'Земля') {
      // Синий океан с глубиной
      const bg = ctx.createRadialGradient(cx - 18, cy - 18, 8, cx, cy, r);
      bg.addColorStop(0, '#a8d8ff');
      bg.addColorStop(0.4, '#3377cc');
      bg.addColorStop(0.85, '#1a4488');
      bg.addColorStop(1, '#0a1a44');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // КОНТИНЕНТЫ
      const drawContinent = (path: () => void, fillColor: string) => {
        ctx.fillStyle = fillColor;
        path();
        // Светлый оттенок поверху для рельефа
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        path();
      };

      // СЕВЕРНАЯ АМЕРИКА
      drawContinent(() => {
        ctx.beginPath();
        ctx.moveTo(20, 32);
        ctx.bezierCurveTo(28, 26, 38, 28, 44, 34);
        ctx.bezierCurveTo(48, 40, 46, 46, 42, 50);
        ctx.bezierCurveTo(40, 54, 36, 56, 32, 58);
        ctx.bezierCurveTo(28, 60, 24, 58, 22, 54);
        ctx.bezierCurveTo(18, 48, 16, 42, 18, 38);
        ctx.bezierCurveTo(18, 35, 18, 33, 20, 32);
        ctx.closePath();
        ctx.fill();
        
        // Полуостров Флорида / Мексика
        ctx.beginPath();
        ctx.moveTo(34, 56);
        ctx.bezierCurveTo(38, 62, 36, 68, 32, 70);
        ctx.bezierCurveTo(30, 70, 30, 64, 32, 60);
        ctx.closePath();
        ctx.fill();
      }, '#3a8a3a');

      // ЮЖНАЯ АМЕРИКА
      drawContinent(() => {
        ctx.beginPath();
        ctx.moveTo(34, 70);
        ctx.bezierCurveTo(40, 70, 44, 76, 44, 82);
        ctx.bezierCurveTo(44, 90, 40, 96, 36, 100);
        ctx.bezierCurveTo(32, 104, 30, 102, 30, 96);
        ctx.bezierCurveTo(30, 90, 30, 82, 32, 76);
        ctx.bezierCurveTo(32, 72, 32, 70, 34, 70);
        ctx.closePath();
        ctx.fill();
      }, '#4a9a3a');

      // ГРЕНЛАНДИЯ
      ctx.fillStyle = 'rgba(245,250,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(52, 28, 6, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // ЕВРОПА
      drawContinent(() => {
        ctx.beginPath();
        ctx.moveTo(60, 38);
        ctx.bezierCurveTo(66, 36, 72, 38, 74, 42);
        ctx.bezierCurveTo(72, 46, 68, 48, 62, 46);
        ctx.bezierCurveTo(58, 44, 58, 40, 60, 38);
        ctx.closePath();
        ctx.fill();
      }, '#4a8a3a');

      // АФРИКА
      drawContinent(() => {
        ctx.beginPath();
        ctx.moveTo(64, 50);
        ctx.bezierCurveTo(72, 48, 78, 52, 80, 60);
        ctx.bezierCurveTo(82, 70, 78, 80, 72, 86);
        ctx.bezierCurveTo(68, 90, 64, 88, 62, 82);
        ctx.bezierCurveTo(58, 72, 58, 60, 62, 54);
        ctx.bezierCurveTo(62, 52, 62, 50, 64, 50);
        ctx.closePath();
        ctx.fill();
      }, '#8a8a3a');

      // АЗИЯ 
      drawContinent(() => {
        ctx.beginPath();
        ctx.moveTo(76, 32);
        ctx.bezierCurveTo(92, 28, 108, 32, 112, 42);
        ctx.bezierCurveTo(114, 50, 110, 56, 102, 58);
        ctx.bezierCurveTo(94, 60, 86, 58, 80, 54);
        ctx.bezierCurveTo(76, 50, 74, 44, 74, 40);
        ctx.bezierCurveTo(74, 36, 74, 33, 76, 32);
        ctx.closePath();
        ctx.fill();
        
        // Инди
        ctx.beginPath();
        ctx.moveTo(90, 58);
        ctx.bezierCurveTo(94, 64, 92, 70, 88, 70);
        ctx.bezierCurveTo(86, 68, 86, 62, 88, 58);
        ctx.closePath();
        ctx.fill();
      }, '#4a8a3a');

      // АВСТРАЛИЯ
      drawContinent(() => {
        ctx.beginPath();
        ctx.ellipse(102, 82, 11, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }, '#a08840');

      //ГОРНЫЕ ЦЕПИ
      ctx.fillStyle = 'rgba(80,60,40,0.4)';
      // Гималаи
      ctx.beginPath();
      ctx.ellipse(92, 48, 8, 2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Анды
      ctx.beginPath();
      ctx.ellipse(34, 86, 2, 12, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Скалистые горы
      ctx.beginPath();
      ctx.ellipse(24, 44, 2, 8, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // ПУСТЫНИ
      ctx.fillStyle = 'rgba(220,200,140,0.4)';
      // Сахара
      ctx.beginPath();
      ctx.ellipse(68, 56, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Аравийский полуостров
      ctx.beginPath();
      ctx.ellipse(78, 56, 5, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // ЛЕДЯНЫЕ ШАПКИ
      // Северный полюс
      const iceNorth = ctx.createLinearGradient(0, 0, 0, 22);
      iceNorth.addColorStop(0, 'rgba(255,255,255,0.95)');
      iceNorth.addColorStop(0.5, 'rgba(240,248,255,0.7)');
      iceNorth.addColorStop(1, 'rgba(220,235,255,0)');
      ctx.fillStyle = iceNorth;
      ctx.fillRect(0, 0, 128, 22);

      // Антарктида
      const iceSouth = ctx.createLinearGradient(0, 104, 0, 128);
      iceSouth.addColorStop(0, 'rgba(220,235,255,0)');
      iceSouth.addColorStop(0.5, 'rgba(240,248,255,0.8)');
      iceSouth.addColorStop(1, 'rgba(255,255,255,0.95)');
      ctx.fillStyle = iceSouth;
      ctx.fillRect(0, 104, 128, 24);

      //ОБЛАКА
      const drawCloud = (x: number, y: number, w: number, h: number, rotation: number, opacity: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        const cloudGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h));
        cloudGrad.addColorStop(0, `rgba(255,255,255,${opacity})`);
        cloudGrad.addColorStop(0.6, `rgba(255,255,255,${opacity * 0.5})`);
        cloudGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cloudGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Циклоны и облачные полосы
      drawCloud(28, 38, 18, 6, -0.2, 0.5);
      drawCloud(58, 30, 22, 5, 0.1, 0.45);
      drawCloud(90, 38, 15, 5, -0.15, 0.4);
      drawCloud(38, 64, 14, 4, 0.3, 0.4);
      drawCloud(82, 72, 18, 5, -0.1, 0.5);
      drawCloud(108, 64, 12, 4, 0.2, 0.35);
      drawCloud(48, 90, 16, 5, -0.25, 0.45);
      drawCloud(74, 96, 14, 4, 0.15, 0.4);
      
      // Спиральный циклон над океаном
      ctx.save();
      ctx.translate(20, 78);
      ctx.rotate(0.4);
      const cyclone = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
      cyclone.addColorStop(0, 'rgba(255,255,255,0.8)');
      cyclone.addColorStop(0.5, 'rgba(255,255,255,0.4)');
      cyclone.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cyclone;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

    } else if (name === 'Марс') {
      // Красная поверхность
      const bg = ctx.createRadialGradient(cx - 18, cy - 15, 8, cx, cy, r);
      bg.addColorStop(0, '#ff9966');
      bg.addColorStop(0.45, '#cc5533');
      bg.addColorStop(0.8, '#aa3322');
      bg.addColorStop(1, '#6a1a0a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Кратеры
      [[40, 45, 10], [75, 60, 8], [55, 80, 7], [82, 42, 6], [35, 75, 8]].forEach(([px, py, pr]) => {
        const cg = ctx.createRadialGradient(px, py, 1, px, py, pr);
        cg.addColorStop(0, 'rgba(80,20,10,0.75)');
        cg.addColorStop(1, 'rgba(80,20,10,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Олимп (вулкан)
      const olymp = ctx.createRadialGradient(42, 52, 0, 42, 52, 20);
      olymp.addColorStop(0, 'rgba(180,90,60,0.7)');
      olymp.addColorStop(1, 'rgba(180,90,60,0)');
      ctx.fillStyle = olymp;
      ctx.beginPath();
      ctx.arc(42, 52, 20, 0, Math.PI * 2);
      ctx.fill();

      // Долина Маринер
      ctx.strokeStyle = 'rgba(60,15,8,0.65)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, 62);
      ctx.bezierCurveTo(50, 58, 70, 66, 95, 62);
      ctx.stroke();

      // Полярные шапки
      const iceCap1 = ctx.createLinearGradient(0, 0, 0, 22);
      iceCap1.addColorStop(0, 'rgba(255,255,255,0.92)');
      iceCap1.addColorStop(1, 'rgba(240,240,255,0)');
      ctx.fillStyle = iceCap1;
      ctx.fillRect(0, 0, W, 22);

      const iceCap2 = ctx.createLinearGradient(0, W - 20, 0, W);
      iceCap2.addColorStop(0, 'rgba(230,230,255,0)');
      iceCap2.addColorStop(1, 'rgba(255,255,255,0.85)');
      ctx.fillStyle = iceCap2;
      ctx.fillRect(0, W - 20, W, 20);

      ctx.restore();

    } else if (name === 'Юпитер') {
      // Базовый цвет
      const bg = ctx.createRadialGradient(cx - 20, cy - 15, 10, cx, cy, r);
      bg.addColorStop(0, '#f8e8c8');
      bg.addColorStop(0.5, '#d4a06a');
      bg.addColorStop(1, '#7a5030');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Горизонтальные полосы
      const strips = [
        { y: 8, h: 9, color: 'rgba(155,110,70,0.55)' },
        { y: 20, h: 10, color: 'rgba(220,185,135,0.5)' },
        { y: 33, h: 9, color: 'rgba(145,100,60,0.6)' },
        { y: 45, h: 10, color: 'rgba(215,175,125,0.5)' },
        { y: 58, h: 9, color: 'rgba(150,105,65,0.55)' },
        { y: 70, h: 10, color: 'rgba(220,185,135,0.5)' },
        { y: 83, h: 9, color: 'rgba(145,100,60,0.55)' },
        { y: 95, h: 10, color: 'rgba(215,175,125,0.45)' },
        { y: 108, h: 9, color: 'rgba(155,110,70,0.5)' },
      ];
      strips.forEach(strip => {
        ctx.fillStyle = strip.color;
        ctx.fillRect(0, strip.y, W, strip.h);
      });

      // Большое красное пятно
      const brs = ctx.createRadialGradient(82, 68, 3, 82, 68, 22);
      brs.addColorStop(0, 'rgba(180,55,30,0.95)');
      brs.addColorStop(0.5, 'rgba(200,70,45,0.8)');
      brs.addColorStop(1, 'rgba(200,70,45,0)');
      ctx.fillStyle = brs;
      ctx.save();
      ctx.translate(82, 68);
      ctx.rotate(-0.2);
      ctx.scale(1.6, 1);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

    } else if (name === 'Сатурн') {
      // Планета
      const bg = ctx.createRadialGradient(cx - 18, cy - 15, 8, cx, cy, r);
      bg.addColorStop(0, '#fff8e0');
      bg.addColorStop(0.4, '#e8d08a');
      bg.addColorStop(0.8, '#c8a860');
      bg.addColorStop(1, '#906030');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const satStrips = [
        { y: 10, h: 8, color: 'rgba(180,150,90,0.4)' },
        { y: 22, h: 9, color: 'rgba(220,200,150,0.35)' },
        { y: 34, h: 8, color: 'rgba(175,145,85,0.45)' },
        { y: 45, h: 9, color: 'rgba(230,210,160,0.35)' },
        { y: 57, h: 8, color: 'rgba(180,150,90,0.4)' },
        { y: 68, h: 9, color: 'rgba(225,205,155,0.35)' },
        { y: 80, h: 8, color: 'rgba(175,145,85,0.4)' },
        { y: 92, h: 9, color: 'rgba(220,200,150,0.35)' },
        { y: 104, h: 8, color: 'rgba(180,150,90,0.4)' },
      ];
      satStrips.forEach(strip => {
        ctx.fillStyle = strip.color;
        ctx.fillRect(0, strip.y, W, strip.h);
      });
      ctx.restore();

      // Кольца ПОВЕРХ планеты
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.35);
      ctx.rotate(-0.12);

      // Внешнее кольцо
      ctx.strokeStyle = 'rgba(200,175,100,0.65)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.stroke();

      // Среднее кольцо
      ctx.strokeStyle = 'rgba(220,195,120,0.8)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI * 2);
      ctx.stroke();

      // Внутреннее кольцо
      ctx.strokeStyle = 'rgba(180,155,85,0.5)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

    } else if (name === 'Уран') {
      // Голубой
      const bg = ctx.createRadialGradient(cx - 18, cy - 15, 8, cx, cy, r);
      bg.addColorStop(0, '#d8f4ff');
      bg.addColorStop(0.4, '#8fd4e8');
      bg.addColorStop(0.8, '#5aaacc');
      bg.addColorStop(1, '#2a6a88');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `rgba(${140 + i * 5},${210 + i * 2},${240},${0.15 + i * 0.02})`;
        ctx.fillRect(0, 10 + i * 14, W, 8);
      }
      ctx.restore();

      // Кольцо
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.3, 1);
      ctx.strokeStyle = 'rgba(170,220,240,0.6)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

    } else if (name === 'Нептун') {
      // Глубокий синий
      const bg = ctx.createRadialGradient(cx - 18, cy - 15, 8, cx, cy, r);
      bg.addColorStop(0, '#7799ee');
      bg.addColorStop(0.4, '#3355bb');
      bg.addColorStop(0.8, '#1a3399');
      bg.addColorStop(1, '#0a1a66');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Полосы
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = `rgba(80,130,210,${0.25 + i * 0.03})`;
        ctx.fillRect(0, 12 + i * 16, W, 9);
      }

      // Большое тёмное пятно
      const ds = ctx.createRadialGradient(80, 58, 2, 80, 58, 20);
      ds.addColorStop(0, 'rgba(10,30,100,0.85)');
      ds.addColorStop(0.6, 'rgba(20,50,130,0.5)');
      ds.addColorStop(1, 'rgba(20,50,130,0)');
      ctx.fillStyle = ds;
      ctx.save();
      ctx.translate(80, 58);
      ctx.scale(1.4, 1);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Яркое облако
      ctx.fillStyle = 'rgba(180,210,255,0.7)';
      ctx.beginPath();
      ctx.ellipse(78, 48, 18, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Свечение вокруг планеты
    const glow = ctx.createRadialGradient(cx, cy, r - 4, cx, cy, r + 8);
    glow.addColorStop(0, 'rgba(255,255,255,0.08)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.fill();

    // Блик
    const shine = ctx.createRadialGradient(cx - 18, cy - 18, 2, cx - 10, cy - 10, r * 0.7);
    shine.addColorStop(0, 'rgba(255,255,255,0.3)');
    shine.addColorStop(0.4, 'rgba(255,255,255,0.08)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Тень
    const shadow = ctx.createRadialGradient(cx + 20, cy + 20, r * 0.3, cx + 15, cy + 15, r);
    shadow.addColorStop(0, 'rgba(0,0,0,0.35)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    return canvas.toDataURL();
  }, [name]);

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={name}
      style={{
        imageRendering: 'auto',
        borderRadius: '50%',
        display: 'block',
      }}
    />
  );
}
