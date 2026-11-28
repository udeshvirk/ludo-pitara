import React from 'react';
import { motion } from 'framer-motion';
import { BOARD_SIZE, rowColToCell } from '../constants';
import type { SNLPlayer } from '../types';
import Coin from '../../../components/ui/Coin';
import { stackPlacement } from '../../../components/ui/stackPlacement';
import StackCountBadge from '../../../components/ui/StackCountBadge';
import StepHop from '../../../components/ui/StepHop';
import { SNL_TOKEN_SCALE } from './snlChrome';

interface CellOccupant { player: SNLPlayer; isMoving: boolean }

interface SNLCellsProps {
  // Cell-number → occupants on that cell.
  playerPositions: Map<number, CellOccupant[]>;
  ladderBases: Set<number>;
  snakeHeads: Set<number>;
}

const SNLCells: React.FC<SNLCellsProps> = ({
  playerPositions, ladderBases, snakeHeads,
}) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      display: 'grid',
      gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
      gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
    }}
  >
    {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, i) => {
      const row = Math.floor(i / BOARD_SIZE);
      const col = i % BOARD_SIZE;
      const cellNum = rowColToCell(row, col);
      const isDark = (row + col) % 2 === 0;
      const baseBg = isDark ? '#d9c38f' : '#eddfbc';
      const occupants = playerPositions.get(cellNum) || [];
      const residents = occupants.filter(o => !o.isMoving);
      const walkers = occupants.filter(o => o.isMoving);

      // Only the cells where a move starts get a coloured number circle:
      // snake head → red, ladder base → green. Snake tails and ladder tops
      // keep the plain number label so the board stays uncluttered.
      let badgeBg: string | null = null;
      const badgeBorder: string | null = null;
      let badgeText = '#34483d';
      if (snakeHeads.has(cellNum))       { badgeBg = '#9d3447'; badgeText = '#fff'; }
      else if (ladderBases.has(cellNum)) { badgeBg = '#326b4d'; badgeText = '#fff'; }

      const isAnchor = badgeBg !== null;
      const isLabel = cellNum === 100;
      const labelText = String(cellNum);

      return (
        <div
          key={`${row}-${col}`}
          className={`snl-cell ${cellNum === 100 ? 'garden-finish' : cellNum === 1 ? 'garden-start' : ''}`}
          style={{
            background: baseBg,
            position: 'relative',
            border: '0.5px solid rgba(95, 148, 117, 0.17)',
          }}
        >
          {isAnchor ? (
            <span
              style={{
                position: 'absolute',
                top: 2,
                left: 2,
                minWidth: 11,
                minHeight: 11,
                width: '25%',
                height: '25%',
                aspectRatio: '1',
                borderRadius: '50%',
                background: badgeBg!,
                border: badgeBorder ? `1px solid ${badgeBorder}` : '1px solid rgba(0,0,0,0.10)',
                color: badgeText,
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: 'clamp(7px, 1.55vmin, 10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 5,
                lineHeight: 1,
              }}
            >
              {cellNum}
            </span>
          ) : (
            <span
              style={{
                position: 'absolute',
                top: 3,
                left: 5,
                fontSize: isLabel ? 'clamp(7px, 1.7vmin, 11px)' : 'clamp(8px, 1.9vmin, 12px)',
                fontWeight: isLabel ? 800 : 700,
                color: cellNum === 100 ? 'var(--gold-deep)' : '#34483d',
                fontFamily: 'var(--font-ui)',
                letterSpacing: isLabel ? 0.6 : 0,
                textTransform: 'uppercase',
                zIndex: 5,
                background: '#eddfbce8',
                borderRadius: 4,
                padding: '0 2px',
              }}
            >
              {labelText}
            </span>
          )}
          {cellNum === 100 && <span className="garden-crown" aria-hidden="true">♛</span>}
          {cellNum === 1 && <span className="garden-flag" aria-hidden="true">⚑</span>}
          {/* Coins sit above every board mark: numbers and badges (5),
              snakes and ladders (SVG, 3). */}
          <div style={{ position: 'absolute', inset: 0, zIndex: 6 }}>
            {/* Residents: stack-layout off their own count so a
                pass-through walker never resizes them. */}
            {residents.map(({ player: p }, idx) => {
              const { sizePercent, leftPercent, topPercent } = stackPlacement(residents.length, idx, SNL_TOKEN_SCALE);
              return (
                <motion.div
                  key={p.id}
                  layoutId={`snl-token-${p.id}`}
                  style={{
                    position: 'absolute',
                    left: `${leftPercent}%`,
                    top: `${topPercent}%`,
                    width: `${sizePercent}%`,
                    height: `${sizePercent}%`,
                    zIndex: 10 + idx,
                  }}
                  // Linear tween matching the 90 ms per-cell step —
                  // see Token.tsx in Ludo for why a longer tween
                  // visually skipped corner cells.
                  transition={{ type: 'tween', ease: 'linear', duration: 0.09 }}
                >
                  <Coin color={p.color} />
                </motion.div>
              );
            })}
            {/* Walker (if any) renders solo on top — keeps the full
                coin size and lets the layoutId animate it smoothly
                between cells without re-flowing residents. */}
            {walkers.map(({ player: p }) => {
              const { sizePercent, leftPercent, topPercent } = stackPlacement(1, 0, SNL_TOKEN_SCALE);
              return (
                <motion.div
                  key={p.id}
                  layoutId={`snl-token-${p.id}`}
                  style={{
                    position: 'absolute',
                    left: `${leftPercent}%`,
                    top: `${topPercent}%`,
                    width: `${sizePercent}%`,
                    height: `${sizePercent}%`,
                    zIndex: 30,
                  }}
                  transition={{ type: 'tween', ease: 'linear', duration: 0.09 }}
                >
                  <StepHop active><Coin color={p.color} /></StepHop>
                </motion.div>
              );
            })}
            {residents.length >= 2 && <StackCountBadge n={residents.length} />}
          </div>
        </div>
      );
    })}
  </div>
);

export default SNLCells;
