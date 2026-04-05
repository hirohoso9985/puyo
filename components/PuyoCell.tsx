'use client';

import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PuyoColor } from '@/lib/puyo-engine';

interface ColorDef {
  primary: string;
  secondary: string;
  dark: string;
  glow: string;
  highlight: string;
}

const COLORS: Record<number, ColorDef> = {
  [PuyoColor.RED]: {
    primary: '#FF2D55',
    secondary: '#FF7090',
    dark: '#8E001C',
    glow: 'rgba(255, 45, 85, 0.65)',
    highlight: '#FFB8C6',
  },
  [PuyoColor.GREEN]: {
    primary: '#32FF7E',
    secondary: '#80FFB0',
    dark: '#008F3B',
    glow: 'rgba(50, 255, 126, 0.65)',
    highlight: '#C0FFD8',
  },
  [PuyoColor.BLUE]: {
    primary: '#00CFFF',
    secondary: '#70E8FF',
    dark: '#005D73',
    glow: 'rgba(0, 207, 255, 0.65)',
    highlight: '#B8F1FF',
  },
  [PuyoColor.YELLOW]: {
    primary: '#FFE600',
    secondary: '#FFF580',
    dark: '#8F8100',
    glow: 'rgba(255, 230, 0, 0.65)',
    highlight: '#FFFAC0',
  },
  [PuyoColor.PURPLE]: {
    primary: '#BF5FFF',
    secondary: '#DC9FFF',
    dark: '#58008E',
    glow: 'rgba(191, 95, 255, 0.65)',
    highlight: '#ECDCFF',
  },
};

interface PuyoCellProps {
  color: PuyoColor;
  isClearing?: boolean;
  isGhost?: boolean;
  size: number;
}

export const PuyoCell = memo(function PuyoCell({
  color,
  isClearing,
  isGhost,
  size,
}: PuyoCellProps) {
  if (color === PuyoColor.EMPTY) return null;
  const def = COLORS[color];
  if (!def) return null;

  const innerSize = size * 0.9;
  const shadowSize = size * 0.12;
  const showFace = !isGhost && !isClearing;

  return (
    <motion.div
      initial={isClearing ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: isGhost ? 0.35 : 1,
        y: isGhost ? 0 : [0, -1.5, 0],
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{
        scale: { type: "spring", stiffness: 300, damping: 20 },
        y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
      }}
      className={isClearing ? 'puyo-clearing' : ''}
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      {/* Outer Glow */}
      {!isGhost && !isClearing && (
        <div
          style={{
            position: 'absolute',
            width: innerSize,
            height: innerSize,
            borderRadius: '50%',
            background: def.glow,
            filter: `blur(${shadowSize}px)`,
            zIndex: 0,
          }}
        />
      )}

      {/* SVG Orb */}
      <svg
        width={`${innerSize}`}
        height={`${innerSize}`}
        viewBox="0 0 100 100"
        style={{
          zIndex: 1,
          filter: isGhost ? `drop-shadow(0 0 2px ${def.glow})` : 'none',
        }}
      >
        <defs>
          <radialGradient id={`grad-${color}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor={def.secondary} />
            <stop offset="45%" stopColor={def.primary} />
            <stop offset="100%" stopColor={def.dark} />
          </radialGradient>
          
          <filter id="lens-blur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
          </filter>
        </defs>

        {/* Main Body */}
        <circle
          cx="50"
          cy="50"
          r={isGhost ? "46" : "48"}
          fill={isGhost ? "none" : `url(#grad-${color})`}
          stroke={isGhost ? def.primary : "none"}
          strokeWidth={isGhost ? "2" : "0"}
          strokeDasharray={isGhost ? "4 2" : "none"}
        />

        {!isGhost && (
          <>
            {/* Glassy Lens Refraction (Subtle) */}
            <path
              d="M 20 80 Q 50 95 80 80 Q 95 50 80 20 Q 50 5 20 20 Q 5 50 20 80"
              fill="rgba(255, 255, 255, 0.05)"
              style={{ pointerEvents: 'none' }}
            />

            {/* Top Specular Highlight */}
            <ellipse
              cx="35"
              cy="28"
              rx="18"
              ry="10"
              fill="white"
              fillOpacity="0.45"
              transform="rotate(-15, 35, 28)"
            />

            {/* Bottom Inner Glow */}
            <ellipse
              cx="60"
              cy="75"
              rx="20"
              ry="8"
              fill={def.highlight}
              fillOpacity="0.25"
              filter="url(#lens-blur)"
            />
          </>
        )}

        {/* Face (procedural) */}
        {showFace && (
          <g style={{ opacity: 0.9 }}>
            {/* Left Eye */}
            <rect x="26" y="52" width="10" height="14" rx="5" fill="#000814" />
            <circle cx="31" cy="56" r="2.5" fill="white" />
            
            {/* Right Eye */}
            <rect x="64" y="52" width="10" height="14" rx="5" fill="#000814" />
            <circle cx="69" cy="56" r="2.5" fill="white" />
            
            {/* Blinking Logic (Visual only) */}
            <motion.rect
              initial={{ scaleY: 0 }}
              animate={{ scaleY: [0, 0, 1, 0, 0] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 1, 1] }}
              x="25" y="51" width="12" height="16" fill={def.primary}
              style={{ originY: 0 }}
            />
             <motion.rect
              initial={{ scaleY: 0 }}
              animate={{ scaleY: [0, 0, 1, 0, 0] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.88, 0.93, 0.98, 1] }}
              x="63" y="51" width="12" height="16" fill={def.primary}
              style={{ originY: 0 }}
            />
          </g>
        )}
      </svg>

      {/* Clearing Particles overlayed on cell */}
      {isClearing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const dist = size * 0.8;
            return (
              <motion.div
                key={i}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{ 
                  x: Math.cos(angle) * dist, 
                  y: Math.sin(angle) * dist,
                  scale: 0,
                  opacity: 0,
                  rotate: 45
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                style={{
                  position: 'absolute',
                  width: size * 0.15,
                  height: size * 0.15,
                  backgroundColor: def.primary,
                  boxShadow: `0 0 10px ${def.glow}`,
                  borderRadius: '20%',
                }}
              />
            );
          })}
        </div>
      )}
    </motion.div>
  );
});
