'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePuyoGame } from '@/hooks/usePuyoGame';
import { PuyoBoard } from './PuyoBoard';
import { NextPuyo } from './NextPuyo';
import { ScoreBoard } from './ScoreBoard';
import { Terminal, Shield, Zap, Power } from 'lucide-react';

export function PuyoGame() {
  const game = usePuyoGame();
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-[100dvh] bg-[#00030a] text-[#c8e8f4] overflow-hidden selection:bg-[#00cfff] selection:text-black">
      {/* Intro Booting Screen */}
      <AnimatePresence>
        {booting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(20px)' }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="fixed inset-0 z-[100] bg-[#000814] flex flex-col items-center justify-center border-4 border-double border-[#00cfff]/20 m-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="flex gap-2">
                <motion.div 
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ repeat: Infinity, duration: 0.2 }}
                  className="w-12 h-12 bg-[#00cfff] rounded-sm"
                />
                <div className="text-4xl font-black tracking-widest text-[#00cfff] italic">PUYO:CORE</div>
              </div>
              <div className="w-64 h-1 bg-white/10 relative overflow-hidden">
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 bg-[#00cfff]"
                />
              </div>
              <div className="font-mono text-[10px] tracking-[0.4em] text-[#00cfff]/50">SYSTEM INITIALIZING...</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center pt-24 pb-8 px-4">
        {/* Top Header */}
        <motion.header
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed top-0 inset-x-0 h-14 bg-[#00030a]/80 backdrop-blur-md border-b border-[#00cfff]/15 z-50 flex items-center justify-between px-6"
        >
          <div className="flex items-center gap-3">
             <div className="flex gap-1">
               <div className="w-1.5 h-6 bg-[#00cfff]" />
               <div className="w-1.5 h-6 bg-[#bf5fff]" />
             </div>
             <span className="font-black tracking-[0.3em] text-sm italic">PUYO ARCADE // v2.4</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[10px] font-bold tracking-widest text-[#00cfff]/40">
             <div className="flex items-center gap-2"><Terminal size={12}/> CORE_SYNC_ACTIVE</div>
             <div className="flex items-center gap-2"><Shield size={12}/> DEFENSE_READY</div>
          </div>
        </motion.header>

        {/* Chain flash overlay */}
        <AnimatePresence>
          {game.isFlashing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none z-40 bg-gradient-to-t from-[#00cfff]/10 to-transparent"
            />
          )}
        </AnimatePresence>

        {/* Main Layout Area */}
        <div className="flex flex-col lg:row gap-12 items-start justify-center max-w-7xl w-full">
          
          {/* Left Panel (Stats) */}
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col gap-6 w-full lg:w-auto"
          >
            <ScoreBoard
              score={game.score}
              level={game.level}
              chain={game.chain}
              maxChain={game.maxChain}
            />
          </motion.div>

          {/* Center Column (Board) */}
          <div className="relative group">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 15 }}
            >
              <PuyoBoard
                board={game.board}
                fallingPiece={game.fallingPiece}
                ghost={game.ghost}
                clearingCells={game.clearingCells}
                isShaking={game.isShaking}
              />
            </motion.div>

            {/* Overlays */}
            <AnimatePresence>
              {game.phase === 'idle' && (
                <MenuOverlay key="idle">
                  <div className="text-[10px] tracking-[0.6em] text-[#00cfff]/60 mb-2 uppercase">Neural Link Established</div>
                  <h1 className="text-5xl font-black italic tracking-tighter text-white mb-10">
                    PUYO<span className="text-[#00cfff] tracking-normal">.</span>CHAIN
                  </h1>
                  <CyberButton onClick={game.startGame} label="ENGAGE SYSTEM" />
                  <KeyHints />
                </MenuOverlay>
              )}

              {game.phase === 'gameover' && (
                <MenuOverlay key="gameover">
                   <div className="text-[#ff2d55] text-4xl font-black italic tracking-tight mb-8">CONNECTION LOST</div>
                   <div className="flex flex-col items-center mb-10">
                      <div className="text-[10px] tracking-[0.4em] text-white/40 mb-1 leading-none uppercase">Sequence Complete</div>
                      <div className="text-4xl font-bold text-[#00cfff]">{game.score.toLocaleString()}</div>
                   </div>
                   <CyberButton onClick={game.startGame} label="RECONNECT" color="#ff2d55" />
                </MenuOverlay>
              )}
            </AnimatePresence>

            {/* In-game Chain Indicator */}
            {game.lastChainResult > 0 && game.phase === 'playing' && (
               <motion.div
                 key={`chain-${game.lastChainResult}`}
                 initial={{ scale: 0.5, opacity: 0, y: 0 }}
                 animate={{ scale: [1.5, 1], opacity: 1, y: -100 }}
                 exit={{ opacity: 0 }}
                 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
               >
                 <div className="text-6xl font-black italic tracking-tighter text-white drop-shadow-[0_0_15px_#00cfff]">
                   {game.lastChainResult}
                   <span className="text-2xl ml-2 not-italic tracking-widest text-[#00cfff]">CHAIN</span>
                 </div>
               </motion.div>
            )}
          </div>

          {/* Right Panel (Next & Help) */}
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col gap-8 w-full lg:w-64"
          >
            <NextPuyo pair={game.nextPair} />
            <div className="p-6 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
               <div className="flex items-center gap-2 text-[#00cfff]/60 text-[10px] tracking-widest mb-6 border-b border-white/5 pb-2">
                 <Zap size={14}/> HOTKEYS
               </div>
               <div className="space-y-4">
                  {[
                    {k: '← →', a: 'SHIFT'},
                    {k: '↑', a: 'ROTATE'},
                    {k: '↓', a: 'DROP'},
                    {k: 'SPACE', a: 'HARD DROP'}
                  ].map(h => (
                    <div key={h.k} className="flex justify-between items-center group">
                      <span className="px-2 py-1 bg-white/10 border border-white/10 rounded text-[9px] font-mono group-hover:bg-[#00cfff]/20 transition-colors">{h.k}</span>
                      <span className="text-[10px] text-white/30 tracking-widest font-bold">{h.a}</span>
                    </div>
                  ))}
               </div>
            </div>
            
            {/* Mobile Touch Layer */}
            <div className="mt-auto pt-8">
               <MobileControls
                 onLeft={game.moveLeft}
                 onRight={game.moveRight}
                 onDown={game.softDrop}
                 onRotate={game.rotateCW}
                 onDrop={game.hardDrop}
               />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ── UI Components ──────────────────────────────────────────────

function MenuOverlay({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-[#000814]/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center"
    >
      {children}
    </motion.div>
  );
}

function CyberButton({ onClick, label, color = "#00cfff" }: { onClick: () => void; label: string, color?: string }) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      style={{
        backgroundColor: color,
        boxShadow: `0 0 30px ${color}40`,
        color: '#000'
      }}
      className="px-10 py-4 rounded-sm font-black text-xs tracking-[0.4em] overflow-hidden relative group"
    >
      <span className="relative z-10">{label}</span>
      <motion.div 
        className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"
      />
    </motion.button>
  );
}

function KeyHints() {
  return (
    <div className="mt-12 opacity-30">
      <div className="text-[8px] tracking-[0.5em] text-[#00cfff] mb-4">SYSTEM_AWAITING_INPUT</div>
      <div className="flex gap-4">
         <div className="w-1 h-1 bg-[#00cfff] rounded-full animate-pulse" />
         <div className="w-1 h-1 bg-[#00cfff] rounded-full animate-pulse delay-75" />
         <div className="w-1 h-1 bg-[#00cfff] rounded-full animate-pulse delay-150" />
      </div>
    </div>
  );
}

function MobileControls({
  onLeft,
  onRight,
  onDown,
  onRotate,
  onDrop,
}: {
  onLeft: () => void;
  onRight: () => void;
  onDown: () => void;
  onRotate: () => void;
  onDrop: () => void;
}) {
  const btn = (icon: string, handler: () => void, wide?: boolean) => (
    <motion.button
      whileTap={{ scale: 0.9, backgroundColor: 'rgba(0, 207, 255, 0.2)' }}
      onClick={handler}
      className={`
        ${wide ? 'w-full text-[10px]' : 'w-14 h-14 text-xl'}
        flex items-center justify-center border border-[#00cfff]/20 bg-[#00cfff]/5 text-[#00cfff] rounded-xl
        font-black tracking-widest
      `}
    >
      {icon}
    </motion.button>
  );

  return (
    <div className="flex flex-col gap-4 items-center">
      <div className="flex gap-4 items-center">
         <div className="flex flex-col gap-4">
            {btn('↑', onRotate)}
            <div className="flex gap-4">
              {btn('←', onLeft)}
              {btn('↓', onDown)}
              {btn('→', onRight)}
            </div>
         </div>
      </div>
      {btn('INITIATE_DROP', onDrop, true)}
    </div>
  );
}
