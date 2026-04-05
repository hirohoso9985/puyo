'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Board, FallingPiece, PuyoPair, PuyoColor,
  createEmptyBoard, randomPair, createSpawnPiece,
  isValidPosition, lockPieceToBoard,
  findClearableGroups, applyClearing, applyGravity,
  checkGameOver, calculateScore, getGhostPiece,
} from '@/lib/puyo-engine';

export type GamePhase = 'idle' | 'playing' | 'clearing' | 'gameover';

export interface GameState {
  board: Board;
  fallingPiece: FallingPiece | null;
  nextPair: PuyoPair;
  score: number;
  level: number;
  chain: number;
  maxChain: number;
  phase: GamePhase;
  clearingCells: Set<string>;
  isFlashing: boolean;
  isShaking: boolean;
  lastChainResult: number;
}

const DROP_SPEEDS = [820, 720, 630, 550, 470, 400, 340, 280, 220, 170, 130, 100];

function dropInterval(level: number): number {
  return DROP_SPEEDS[Math.min(level - 1, DROP_SPEEDS.length - 1)];
}

function makeInitialState(): GameState {
  return {
    board: createEmptyBoard(),
    fallingPiece: null,
    nextPair: [PuyoColor.RED, PuyoColor.GREEN], // Fixed initial pair for hydration safety
    score: 0,
    level: 1,
    chain: 0,
    maxChain: 0,
    phase: 'idle',
    clearingCells: new Set(),
    isFlashing: false,
    isShaking: false,
    lastChainResult: 0,
  };
}

export function usePuyoGame() {
  const [gs, setGs] = useState<GameState>(makeInitialState);
  const gsRef = useRef(gs);
  gsRef.current = gs;

  // Recursive chain processor — stable reference via useCallback([])
  const processBoard = useCallback((
    board: Board,
    chainCount: number,
    currentNextPair: PuyoPair,
  ) => {
    const groups = findClearableGroups(board);

    if (groups.length === 0) {
      // No matches — try to spawn next piece
      const newNextPair = randomPair();
      const newPiece = createSpawnPiece(currentNextPair);

      if (checkGameOver(board) || !isValidPosition(board, newPiece)) {
        setGs(prev => ({
          ...prev,
          board,
          fallingPiece: null,
          phase: 'gameover',
          clearingCells: new Set(),
          chain: chainCount,
          maxChain: Math.max(prev.maxChain, chainCount),
          isFlashing: false,
        }));
        return;
      }

      setGs(prev => ({
        ...prev,
        board,
        fallingPiece: newPiece,
        nextPair: newNextPair,
        phase: 'playing',
        clearingCells: new Set(),
        chain: chainCount,
        maxChain: Math.max(prev.maxChain, chainCount),
        isFlashing: false,
        lastChainResult: chainCount,
      }));
      return;
    }

    // Matches found — animate clearing
    const newChain = chainCount + 1;
    const pts = calculateScore(newChain, groups);
    const clearSet = new Set(groups.flat().map(([r, c]) => `${r},${c}`));

    setGs(prev => {
      const newScore = prev.score + pts;
      return {
        ...prev,
        board,
        fallingPiece: null,
        phase: 'clearing',
        clearingCells: clearSet,
        chain: newChain,
        maxChain: Math.max(prev.maxChain, newChain),
        score: newScore,
        level: Math.floor(newScore / 2000) + 1,
        isFlashing: newChain >= 2,
      };
    });

    setTimeout(() => {
      const cleared = applyClearing(board, groups);
      const settled = applyGravity(cleared);
      setGs(prev => ({ ...prev, board: settled, clearingCells: new Set(), isFlashing: false }));

      setTimeout(() => {
        processBoard(settled, newChain, currentNextPair);
      }, 260);
    }, 460);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startGame = useCallback(() => {
    const p1 = randomPair();
    const p2 = randomPair();
    setGs({
      board: createEmptyBoard(),
      fallingPiece: createSpawnPiece(p1),
      nextPair: p2,
      score: 0,
      level: 1,
      chain: 0,
      maxChain: 0,
      phase: 'playing',
      clearingCells: new Set(),
      isFlashing: false,
      isShaking: false,
      lastChainResult: 0,
    });
  }, []);

  const moveLeft = useCallback(() => {
    setGs(prev => {
      if (prev.phase !== 'playing' || !prev.fallingPiece) return prev;
      const moved = { ...prev.fallingPiece, pivotCol: prev.fallingPiece.pivotCol - 1 };
      return isValidPosition(prev.board, moved) ? { ...prev, fallingPiece: moved } : prev;
    });
  }, []);

  const moveRight = useCallback(() => {
    setGs(prev => {
      if (prev.phase !== 'playing' || !prev.fallingPiece) return prev;
      const moved = { ...prev.fallingPiece, pivotCol: prev.fallingPiece.pivotCol + 1 };
      return isValidPosition(prev.board, moved) ? { ...prev, fallingPiece: moved } : prev;
    });
  }, []);

  const rotateCW = useCallback(() => {
    setGs(prev => {
      if (prev.phase !== 'playing' || !prev.fallingPiece) return prev;
      const newRot = (prev.fallingPiece.rotation + 1) % 4;
      const rotated = { ...prev.fallingPiece, rotation: newRot };

      if (isValidPosition(prev.board, rotated)) return { ...prev, fallingPiece: rotated };

      // Wall/floor kicks
      const kicks: FallingPiece[] = [
        { ...rotated, pivotCol: rotated.pivotCol + 1 },
        { ...rotated, pivotCol: rotated.pivotCol - 1 },
        { ...rotated, pivotRow: rotated.pivotRow - 1 },
        { ...rotated, pivotRow: rotated.pivotRow + 1 },
      ];
      for (const k of kicks) {
        if (isValidPosition(prev.board, k)) return { ...prev, fallingPiece: k };
      }
      return prev;
    });
  }, []);

  const softDrop = useCallback(() => {
    const { phase, fallingPiece, board, nextPair } = gsRef.current;
    if (phase !== 'playing' || !fallingPiece) return;

    const moved = { ...fallingPiece, pivotRow: fallingPiece.pivotRow + 1 };
    if (isValidPosition(board, moved)) {
      setGs(prev => {
        if (prev.phase !== 'playing' || !prev.fallingPiece) return prev;
        return { ...prev, fallingPiece: moved };
      });
    } else {
      const newBoard = lockPieceToBoard(board, fallingPiece);
      setGs(prev => ({ ...prev, fallingPiece: null, phase: 'clearing' }));
      processBoard(newBoard, 0, nextPair);
    }
  }, [processBoard]);

  const hardDrop = useCallback(() => {
    const { phase, fallingPiece, board, nextPair } = gsRef.current;
    if (phase !== 'playing' || !fallingPiece) return;

    let dropped = fallingPiece;
    while (isValidPosition(board, { ...dropped, pivotRow: dropped.pivotRow + 1 })) {
      dropped = { ...dropped, pivotRow: dropped.pivotRow + 1 };
    }

    const newBoard = lockPieceToBoard(board, dropped);
    setGs(prev => ({ ...prev, fallingPiece: null, phase: 'clearing', isShaking: true }));
    
    setTimeout(() => {
      setGs(prev => ({ ...prev, isShaking: false }));
    }, 150);

    processBoard(newBoard, 0, nextPair);
  }, [processBoard]);

  // Auto-drop timer
  useEffect(() => {
    if (gs.phase !== 'playing') return;
    const id = setInterval(softDrop, dropInterval(gs.level));
    return () => clearInterval(id);
  }, [gs.phase, gs.level, softDrop]);

  // Keyboard handler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { phase } = gsRef.current;

      if (phase === 'idle' || phase === 'gameover') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (phase !== 'playing') return;

      switch (e.code) {
        case 'ArrowLeft':  e.preventDefault(); moveLeft(); break;
        case 'ArrowRight': e.preventDefault(); moveRight(); break;
        case 'ArrowDown':  e.preventDefault(); softDrop(); break;
        case 'ArrowUp':    e.preventDefault(); rotateCW(); break;
        case 'Space':      e.preventDefault(); hardDrop(); break;
        case 'KeyZ':       e.preventDefault(); rotateCW(); break;
        case 'KeyX':       e.preventDefault(); rotateCW(); break;
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startGame, moveLeft, moveRight, softDrop, rotateCW, hardDrop]);

  return {
    ...gs,
    ghost: gs.fallingPiece && gs.phase === 'playing'
      ? getGhostPiece(gs.board, gs.fallingPiece)
      : null,
    startGame,
    moveLeft,
    moveRight,
    softDrop,
    hardDrop,
    rotateCW,
  };
}
