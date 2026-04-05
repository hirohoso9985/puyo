'use client';

import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { PuyoPair } from '@/lib/puyo-engine';
import { PuyoCell } from './PuyoCell';
import { Layers } from 'lucide-react';

interface NextPuyoProps {
  pair: PuyoPair;
}

const PREVIEW_SIZE = 40;

export const NextPuyo = memo(function NextPuyo({ pair }: NextPuyoProps) {
  return (
    <div className="relative group">
      {/* Label */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <Layers size={14} className="text-[#00cfff]/60" />
        <span className="text-[10px] font-black tracking-[0.4em] text-white/40 uppercase">
          NEXT_SEQUENCE
        </span>
      </div>

      {/* Preview Container */}
      <div className="relative p-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden">
        {/* Animated Scanning Line */}
        <motion.div
           initial={{ top: '-10%' }}
           animate={{ top: '110%' }}
           transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
           className="absolute left-0 right-0 h-[2px] bg-[#00cfff]/30 blur-[1px] shadow-[0_0_8px_#00cfff] z-10"
        />

        <div className="flex flex-col gap-2 relative z-0">
          {/* Secondary (top in spawn) */}
          <motion.div 
            key={`next-1-${pair[1]}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-10 h-10"
          >
            <PuyoCell color={pair[1]} size={PREVIEW_SIZE} />
          </motion.div>
          {/* Pivot (bottom in spawn) */}
          <motion.div 
            key={`next-0-${pair[0]}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="w-10 h-10"
          >
            <PuyoCell color={pair[0]} size={PREVIEW_SIZE} />
          </motion.div>
        </div>
        
        {/* Subtle decorative corners */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#00cfff]/30" />
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#00cfff]/30" />
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#00cfff]/30" />
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#00cfff]/30" />
      </div>
    </div>
  );
});
