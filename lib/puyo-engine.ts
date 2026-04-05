export const ROWS = 12;
export const COLS = 6;
export const SPAWN_COL = 2;
export const MIN_GROUP = 4;

export enum PuyoColor {
  EMPTY = 0,
  RED = 1,
  GREEN = 2,
  BLUE = 3,
  YELLOW = 4,
  PURPLE = 5,
}

export type Board = PuyoColor[][];
export type PuyoPair = [PuyoColor, PuyoColor]; // [pivot, secondary]

// Secondary puyo offset from pivot: 0=UP 1=RIGHT 2=DOWN 3=LEFT
export const ROTATION_OFFSETS: [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

export interface FallingPiece {
  pivotRow: number;
  pivotCol: number;
  rotation: number;
  colors: PuyoPair;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => new Array<PuyoColor>(COLS).fill(PuyoColor.EMPTY));
}

export function randomColor(): PuyoColor {
  return (Math.floor(Math.random() * 5) + 1) as PuyoColor;
}

export function randomPair(): PuyoPair {
  return [randomColor(), randomColor()];
}

export function getSecondaryPos(piece: FallingPiece): [number, number] {
  const [dr, dc] = ROTATION_OFFSETS[piece.rotation];
  return [piece.pivotRow + dr, piece.pivotCol + dc];
}

export function createSpawnPiece(colors: PuyoPair): FallingPiece {
  // Spawn with secondary BELOW pivot (rotation=2), both visible at top
  return { pivotRow: 0, pivotCol: SPAWN_COL, rotation: 2, colors };
}

export function isValidPosition(board: Board, piece: FallingPiece): boolean {
  const { pivotRow, pivotCol } = piece;
  const [sr, sc] = getSecondaryPos(piece);

  const ok = (r: number, c: number): boolean => {
    if (c < 0 || c >= COLS) return false;
    if (r >= ROWS) return false;
    if (r < 0) return true; // above board is fine (spawn)
    return board[r][c] === PuyoColor.EMPTY;
  };

  return ok(pivotRow, pivotCol) && ok(sr, sc);
}

export function lockPieceToBoard(board: Board, piece: FallingPiece): Board {
  const next = board.map(r => [...r]);
  const { pivotRow, pivotCol, colors } = piece;
  const [sr, sc] = getSecondaryPos(piece);
  if (pivotRow >= 0 && pivotRow < ROWS) next[pivotRow][pivotCol] = colors[0];
  if (sr >= 0 && sr < ROWS) next[sr][sc] = colors[1];
  return next;
}

export function findClearableGroups(board: Board): [number, number][][] {
  const seen = new Set<string>();
  const result: [number, number][][] = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`;
      if (board[r][c] === PuyoColor.EMPTY || seen.has(key)) continue;

      const color = board[r][c];
      const group: [number, number][] = [];
      const stack: [number, number][] = [[r, c]];

      while (stack.length) {
        const [cr, cc] = stack.pop()!;
        const k = `${cr},${cc}`;
        if (seen.has(k)) continue;
        if (cr < 0 || cr >= ROWS || cc < 0 || cc >= COLS) continue;
        if (board[cr][cc] !== color) continue;
        seen.add(k);
        group.push([cr, cc]);
        stack.push([cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]);
      }

      if (group.length >= MIN_GROUP) result.push(group);
    }
  }

  return result;
}

export function applyClearing(board: Board, groups: [number, number][][]): Board {
  const next = board.map(r => [...r]);
  for (const g of groups) for (const [r, c] of g) next[r][c] = PuyoColor.EMPTY;
  return next;
}

export function applyGravity(board: Board): Board {
  const next = createEmptyBoard();
  for (let c = 0; c < COLS; c++) {
    const col: PuyoColor[] = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][c] !== PuyoColor.EMPTY) col.push(board[r][c]);
    }
    col.forEach((color, i) => { next[ROWS - 1 - i][c] = color; });
  }
  return next;
}

export function checkGameOver(board: Board): boolean {
  // Classic arcade rule: game over if spawn col in top rows is blocked
  return board[0][SPAWN_COL] !== PuyoColor.EMPTY;
}

export function getGhostPiece(board: Board, piece: FallingPiece): FallingPiece | null {
  let ghost = piece;
  while (isValidPosition(board, { ...ghost, pivotRow: ghost.pivotRow + 1 })) {
    ghost = { ...ghost, pivotRow: ghost.pivotRow + 1 };
  }
  return ghost.pivotRow > piece.pivotRow ? ghost : null;
}

export function getBoardDisplay(board: Board, piece: FallingPiece | null): Board {
  if (!piece) return board;
  const display = board.map(r => [...r]);
  const { pivotRow, pivotCol, colors } = piece;
  const [sr, sc] = getSecondaryPos(piece);
  if (pivotRow >= 0 && pivotRow < ROWS) display[pivotRow][pivotCol] = colors[0];
  if (sr >= 0 && sr < ROWS) display[sr][sc] = colors[1];
  return display;
}

// Scoring per official Puyo Puyo chain formula
const CHAIN_POWERS = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320];
const COLOR_BONUSES = [0, 3, 6, 12, 24];
const GROUP_BONUSES = [0, 2, 3, 4, 5, 6, 7, 10, 10, 10];

export function calculateScore(chain: number, groups: [number, number][][]): number {
  const puyosCleared = groups.reduce((s, g) => s + g.length, 0);
  const chainPower = CHAIN_POWERS[Math.min(chain - 1, CHAIN_POWERS.length - 1)] ?? 0;
  const colorBonus = COLOR_BONUSES[Math.min(groups.length - 1, COLOR_BONUSES.length - 1)] ?? 0;
  const groupBonus = groups.reduce((s, g) => {
    return s + (GROUP_BONUSES[Math.max(0, Math.min(g.length - 4, GROUP_BONUSES.length - 1))] ?? 0);
  }, 0);
  return puyosCleared * 10 * Math.max(1, chainPower + colorBonus + groupBonus);
}
