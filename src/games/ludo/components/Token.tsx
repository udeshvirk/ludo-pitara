import React from 'react';
import { motion } from 'framer-motion';
import type { PlayerColor } from '../types';
import { PLAYER_COLORS } from '../constants';
import { useLudoStore } from '../store';
import Coin from '../../../components/ui/Coin';
import StepHop from '../../../components/ui/StepHop';
import { stackPlacement } from '../../../components/ui/stackPlacement';

interface TokenProps {
  tokenId: string;
  color: PlayerColor;
  isSelectable: boolean;
  stackIndex: number;
  stackSize: number;
  // When the cell shows a colour-picker popup (mixed-colour teammate
  // stack in partner mode), the overlay above the cell captures taps —
  // the token still pulses to signal "tappable" but its own onClick is
  // suppressed so a stray tap can't bypass the picker.
  suppressClick?: boolean;
}

const LudoTokenInner: React.FC<TokenProps> = ({ tokenId, color, isSelectable, stackIndex, stackSize, suppressClick = false }) => {
  const selectToken = useLudoStore(s => s.selectToken);
  const walking = useLudoStore(s => s.movingTokenId === tokenId);
  const { sizePercent, leftPercent, topPercent } = stackPlacement(stackSize, stackIndex);

  return (
    <motion.button
      layoutId={tokenId}
      type="button"
      className={isSelectable ? 'ludo-coin-choice' : undefined}
      disabled={!isSelectable || suppressClick}
      onClick={() => !suppressClick && isSelectable && selectToken(tokenId)}
      aria-label={`${isSelectable ? 'Move' : ''} ${color} coin ${tokenId.split('-').at(-1)}`}
      style={{
        position: 'absolute',
        left: `${leftPercent}%`,
        top: `${topPercent}%`,
        width: `${sizePercent}%`,
        height: `${sizePercent}%`,
        padding: 0,
        background: 'transparent',
        border: 'none',
        cursor: isSelectable && !suppressClick ? 'pointer' : 'default',
        zIndex: isSelectable ? 25 : 10 + stackIndex,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      // Linear tween whose duration matches the store's per-cell step
      // interval (90 ms — see `setTimeout(advance, 90)`). Going LONGER
      // looks smoother in isolation but the next step re-aims the
      // running tween before it reaches its target, so the path's
      // corner cells get visually skipped. Matching the step keeps
      // every cell on the walk visible — slight settle at each cell
      // is preferred over a corner-cutting glide.
      transition={{ type: 'tween', ease: 'linear', duration: 0.09 }}
    >
      {isSelectable && <span className="ludo-coin-marker" aria-hidden="true">▼</span>}
      <StepHop active={walking}><Coin color={PLAYER_COLORS[color].bg} active={isSelectable} /></StepHop>
    </motion.button>
  );
};

// React.memo so a cell's resident tokens don't re-render when an
// unrelated token moves. All props are primitives — default shallow
// comparison is sufficient.
const LudoToken = React.memo(LudoTokenInner);
export default LudoToken;
