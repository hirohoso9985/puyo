# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Dev server at http://localhost:3000
npm run build    # Production build
npm run lint     # ESLint
```

## Stack

- **Next.js 16** (App Router, `app/` directory) + **React 19**
- **TypeScript** strict mode
- **Tailwind CSS v4** — configured via `@theme` in `globals.css`; no `tailwind.config.js`
- Path alias `@/*` maps to project root

## Architecture

Single-page Puyo Puyo arcade game. Logic is fully separated from UI.

### Game Engine (`lib/puyo-engine.ts`)
All pure, stateless functions — board operations return new arrays (immutable style).
- `Board` = `PuyoColor[][]`, 12 rows × 6 cols (row 0 = top)
- `FallingPiece`: pivot cell + rotation (0–3) + two colors. `getSecondaryPos()` computes the second puyo via `ROTATION_OFFSETS[rotation]`
- `findClearableGroups()` — flood-fill per cell, collects groups of 4+ same-color connected puyos
- `applyGravity()` — rebuilds each column bottom-up
- `calculateScore()` — chain-based scoring (chain power × color bonus × group bonus)
- `getBoardDisplay()` — overlays the falling piece onto the static board for rendering
- `getGhostPiece()` — drops the falling piece to the lowest valid position

### State Machine (`hooks/usePuyoGame.ts`)
Phases: `idle → playing → clearing → gameover`

Key patterns:
- `gsRef.current` mirrors latest state for use inside stable callbacks (avoids stale closures)
- `processBoard(board, chainCount, nextPair)` — recursive async function driving the chain sequence: 450ms pop animation → clear + gravity → 250ms settle → recheck. Defined with `useCallback([])` as a stable self-referencing closure
- `softDrop` / `hardDrop` read from `gsRef.current` and call `processBoard` directly (not via `setGs`) to avoid async state race conditions
- Auto-drop `setInterval` restarts whenever `phase` or `level` changes

### Components
- `PuyoGame` — layout, overlays (idle/gameover), chain flash, mobile buttons
- `PuyoBoard` — absolute-positioned cell divs over 6×12 grid; renders ghost piece separately, then non-empty board cells
- `PuyoCell` — CSS radial-gradient orb with `box-shadow` glow + highlight + face; `isClearing` triggers `puyo-pop` keyframe
- `ScoreBoard` / `NextPuyo` — stat display panels

### Fonts

## 要件定義 (Requirement Definition)

### 1. 基本ゲームルール
- **フィールド**: 6列 × 12行（表示領域）+ 2行（スポーンバッファ）。
- **ぷよの種類**: 5色（赤、緑、青、黄、紫）。
- **消去条件**: 同じ色のぷよが上下左右に4つ以上繋がると消去される。
- **落下法則**: ぷよは重力に従い、下の空きスペースへ移動。消去後は上のぷよが自由落下し、新たな連鎖が発生する可能性がある。

### 2. 操作体系 (Controls)
| 操作項目 | キーボード | モバイル | 備考 |
| :-- | :-- | :-- | :-- |
| **移動** | `←` `→` / `A` `D` | ボタン (L/R) | 横移動 |
| **回転 (右)** | `↑` / `Z` / `X` | ボタン (↑) | 壁蹴り(Wall kick)対応 |
| **ソフトドロップ**| `↓` / `S` | ボタン (↓) | 下降速度アップ |
| **ハードドロップ**| `SPACE` | ボタン (DROP) | 一瞬で設置 |
| **ゲーム開始** | `ENTER` / `SPACE` | ボタン (START) | アイドル/ゲームオーバー時 |

### 3. UI/UX 演出 (Modern & Advanced)
- **テーマ**: ダーク・グラスモーフィズム、ネオン・サイバーパンクの究極的な追求。
- **視覚効果 (Visual Excellence)**:
  - **ぷよの質感**: 複数のグラデーション、内部発光、ハイライトレイヤーを重ねたSVG製のオーブ。液体のような質感を表現。
  - **背景**: 視差効果を伴う動的なサイバー・グリッド、CRT/スキャンライン・オーバーレイ、浮遊するサイバー・パーティクル。
  - **発光 (Bloom)**: 全てのネオン・カラーに対する高品位な眩光(box-shadow/drop-shadow)効果。
- **ゲーム・フィール (Juice)**:
  - **弾力 (Squash & Stretch)**: 自由落下、設置、接地時の有機的な伸縮アニメーションを Framer Motion で実装。
  - **衝撃 (Impact)**: 連鎖数に応じた段階的な画面シェイク、画面全体のネオン・フラッシュ。
  - **コンボ演出**: 連鎖発生時に画面中央に浮き出すルミナス(発光)・チェーン・メッセージ。
- **HUD**: 未来的な Orbitron/Rajdhani フォントを採用し、全てのパネルにグラスモーフィズム（透過・ぼかし）とグローを適用。

### 4. スコア・難易度・技術要件
- **スコア計算**: 公式の連鎖ボーナス式をベースに「連鎖数 × 色ボーナス × 連結ボーナス × 10」を算出。
- **レベルシステム**: スコアに応じて落下速度が段階的に上昇。
- **パフォーマンス**: 安定した 60fps の維持、モバイルでのシームレスなマルチタッチ操作の提供。

---
