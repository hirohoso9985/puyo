'use client';

import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Zap, Activity, Target, Shield } from 'lucide-react';

interface ScoreBoardProps {
  score: number;
  level: number;
  chain: number;
  maxChain: number;
}

export const ScoreBoard = memo(function ScoreBoard({
  score,
  level,
  chain,
  maxChain,
}: ScoreBoardProps) {
  return (
    <div className="flex flex-col gap-4 w-full min-w-[200px]">
      {/* HUD Panel: Score */}
      <StatPanel
        label="CORE_SYNC_SCORE"
        value={score.toLocaleString()}
        icon={<Zap size={14} className="text-[#00cfff]" />}
        color="#00cfff"
        main
      />

      {/* Grid of smaller stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
        <StatPanel
          label="THREAT_LEVEL"
          value={String(level)}
          icon={<Shield size={14} className="text-[#bf5fff]" />}
          color="#bf5fff"
        />
        <StatPanel
          label="ACTIVE_CHAIN"
          value={chain > 0 ? `×${chain}` : '---'}
          icon={<Activity size={14} className="text-[#32ff7e]" />}
          color="#32ff7e"
          glow={chain > 0}
        />
        <StatPanel
          label="PEAK_SEQUENCE"
          value={maxChain > 0 ? `×${maxChain}` : '---'}
          icon={<Target size={14} className="text-[#ffe600]" />}
          color="#ffe600"
        />
      </div>
    </div>
  );
});

function StatPanel({
  label,
  value,
  icon,
  color,
  main,
  glow
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  main?: boolean;
  glow?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`
        relative overflow-hidden
        p-4 bg-white/5 backdrop-blur-md
        border border-white/10 rounded-lg
        ${main ? 'border-l-4' : 'border-l-2'}
      `}
      style={{ borderLeftColor: color }}
    >
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-[9px] tracking-[0.3em] font-black text-white/40 uppercase">
          {label}
        </span>
      </div>
      
      <motion.div
        key={value}
        initial={{ scale: 1.1, filter: "brightness(2)" }}
        animate={{ scale: 1, filter: "brightness(1)" }}
        className={`
          font-black tracking-widest
          ${main ? 'text-3xl' : 'text-xl'}
        `}
        style={{ 
          color: color,
          textShadow: glow ? `0 0 15px ${color}` : 'none'
        }}
      >
        {value}
      </motion.div>

      {/* Background Decorative Element */}
      <div 
        className="absolute bottom-0 right-0 p-1 opacity-5 pointer-events-none"
        style={{ color: color }}
      >
        {icon}
      </div>
    </motion.div>
  );
}
