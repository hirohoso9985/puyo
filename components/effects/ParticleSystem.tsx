'use client';

import React, { useRef, useEffect, useCallback } from 'react';
import { PuyoColor } from '@/lib/puyo-engine';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ParticleSystemProps {
  width: number;
  height: number;
  cellSize: number;
  clearingCells: Set<string>;
  board: PuyoColor[][];
}

const COLORS: Record<number, string> = {
  [PuyoColor.RED]: '#FF2D55',
  [PuyoColor.GREEN]: '#32FF7E',
  [PuyoColor.BLUE]: '#00CFFF',
  [PuyoColor.YELLOW]: '#FFE600',
  [PuyoColor.PURPLE]: '#BF5FFF',
};

export function ParticleSystem({ width, height, cellSize, clearingCells, board }: ParticleSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const requestRef = useRef<number>(0);
  const prevClearingRef = useRef<Set<string>>(new Set());

  const spawnParticles = useCallback((r: number, c: number, color: PuyoColor) => {
    const hex = COLORS[color] || '#FFF';
    const centerX = c * cellSize + cellSize / 2;
    const centerY = r * cellSize + cellSize / 2;

    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;
      particles.current.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // Slight upward bias
        size: Math.random() * 4 + 2,
        color: hex,
        life: 1,
        maxLife: Math.random() * 0.5 + 0.5,
      });
    }
  }, [cellSize]);

  useEffect(() => {
    // Check for new clearing cells
    if (clearingCells.size > 0 && prevClearingRef.current.size === 0) {
      clearingCells.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        const color = board[r][c];
        if (color !== PuyoColor.EMPTY) {
          spawnParticles(r, c, color);
        }
      });
    }
    prevClearingRef.current = new Set(clearingCells);
  }, [clearingCells, board, spawnParticles]);

  const animate = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    particles.current = particles.current.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // Gravity
      p.life -= 0.02;

      if (p.life <= 0) return false;

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      
      // Draw a small glowing square
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      
      return true;
    });

    requestRef.current = requestAnimationFrame(animate);
  }, [width, height]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 pointer-events-none z-30"
      style={{ width, height }}
    />
  );
}
