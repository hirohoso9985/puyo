'use client';

import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Board,
  FallingPiece,
  PuyoColor,
  ROWS,
  COLS,
  getBoardDisplay,
  getSecondaryPos,
} from '@/lib/puyo-engine';
import { PuyoCell } from './PuyoCell';
import { ParticleSystem } from './effects/ParticleSystem';

export const CELL_SIZE = 44;

interface PuyoBoardProps {
  board: Board;
  fallingPiece: FallingPiece | null;
  ghost: FallingPiece | null;
  clearingCells: Set<string>;
  isShaking?: boolean;
}

export const PuyoBoard = memo(function PuyoBoard({
  board,
  fallingPiece,
  ghost,
  clearingCells,
  isShaking,
}: PuyoBoardProps) {
  const displayBoard = getBoardDisplay(board, fallingPiece);

  // Ghost cells
  const ghostMap = new Map<string, PuyoColor>();
  if (ghost) {
    const { pivotRow, pivotCol, colors } = ghost;
    const [sr, sc] = getSecondaryPos(ghost);
    if (pivotRow >= 0) ghostMap.set(`${pivotRow},${pivotCol}`, colors[0]);
    if (sr >= 0) ghostMap.set(`${sr},${sc}`, colors[1]);
  }

  return (
    <div className="relative">
      {/* Decorative Outer Frame */}
      <div 
        style={{
          position: 'absolute',
          inset: -12,
          padding: 12,
          borderRadius: 12,
          background: 'linear-gradient(135deg, rgba(0, 207, 255, 0.15) 0%, transparent 40%, rgba(191, 95, 255, 0.1) 100%)',
          border: '1px solid rgba(0, 207, 255, 0.08)',
          pointerEvents: 'none',
          boxShadow: '0 0 40px rgba(0, 207, 255, 0.05)',
        }}
      />

      {/* Main Board Container */}
      <div
        className={isShaking ? 'board-shaking' : ''}
        style={{
          width: COLS * CELL_SIZE,
          height: ROWS * CELL_SIZE,
          position: 'relative',
          backgroundColor: 'rgba(0, 3, 10, 0.95)',
          borderRadius: 8,
          overflow: 'hidden',
          border: '2px solid rgba(0, 207, 255, 0.35)',
          boxShadow: `
            0 0 20px rgba(0, 207, 255, 0.15),
            inset 0 0 30px rgba(0, 0, 30, 0.8)
          `,
        }}
      >
        {/* Dynamic Background Data Grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.15,
            backgroundImage: `
              linear-gradient(rgba(0, 207, 255, 0.2) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 207, 255, 0.2) 1px, transparent 1px)
            `,
            backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            pointerEvents: 'none',
          }}
        />

        {/* Board Cells & Ghost */}
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          {/* Ghost Layer */}
          {Array.from(ghostMap.entries()).map(([key, color]) => {
            const [r, c] = key.split(',').map(Number);
            return (
              <div
                key={`ghost-${key}`}
                style={{
                  position: 'absolute',
                  top: r * CELL_SIZE,
                  left: c * CELL_SIZE,
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  zIndex: 1,
                }}
              >
                <PuyoCell color={color} isGhost size={CELL_SIZE} />
              </div>
            );
          })}

          {/* Active/Static Layer */}
          <AnimatePresence mode="popLayout">
            {displayBoard.flatMap((row, r) =>
              row.map((color, c) => {
                if (color === PuyoColor.EMPTY) return null;
                const key = `${r},${c}`;
                const isClearing = clearingCells.has(key);
                
                return (
                  <motion.div
                    key={key}
                    layout
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.5, filter: 'brightness(3)' }}
                    style={{
                      position: 'absolute',
                      top: r * CELL_SIZE,
                      left: c * CELL_SIZE,
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      zIndex: isClearing ? 10 : 2,
                    }}
                  >
                    <PuyoCell
                      color={color}
                      isClearing={isClearing}
                      size={CELL_SIZE}
                    />
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* High-end Particle Effects */}
        <ParticleSystem 
          width={COLS * CELL_SIZE} 
          height={ROWS * CELL_SIZE} 
          cellSize={CELL_SIZE} 
          clearingCells={clearingCells}
          board={board}
        />

        {/* Ambient Top Glow */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 40,
            background: 'linear-gradient(to bottom, rgba(0, 207, 255, 0.1), transparent)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Decorative Side Accents */}
      <div 
        style={{
          position: 'absolute',
          top: '20%',
          left: -4,
          bottom: '20%',
          width: 2,
          background: 'var(--neon-cyan)',
          boxShadow: '0 0 10px var(--neon-cyan)',
          borderRadius: 2,
          opacity: 0.6,
        }}
      />
      <div 
        style={{
          position: 'absolute',
          top: '20%',
          right: -4,
          bottom: '20%',
          width: 2,
          background: 'var(--neon-purple)',
          boxShadow: '0 0 10px var(--neon-purple)',
          borderRadius: 2,
          opacity: 0.6,
        }}
      />
    </div>
  );
});
