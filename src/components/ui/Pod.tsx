import { useEffect, type CSSProperties } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import Avatar from './Avatar';
import Die from './Die';

interface PodProps {
  color: string;
  label: string;
  name: string;
  isActive: boolean;
  isRolling: boolean;
  diceValue: number | null;
  lastRoll?: number | null;
  onRoll?: () => void;
  canRoll: boolean;
  statusText?: string;
  compact?: boolean;
  isBot?: boolean;
  arrowSide?: 'left' | 'right';
  // The player must pick a coin, not roll: the card stops pointing at its
  // die (no arrow, no pulse) so the bouncing coins on the board lead.
  awaitingCoin?: boolean;
}

// Wiggle the die when a human's roll becomes available, then nudge again
// while it waits untouched, so the next action is hard to miss.
const NUDGE_FIRST_MS = 350;
const NUDGE_REPEAT_MS = 4000;
const WIGGLE = { rotate: [0, -14, 11, -7, 3, 0], transition: { duration: 0.55, ease: 'easeInOut' as const } };

// A player identity strip sits above a dedicated dice tray, with the turn
// status in a full-width footer. Names and status stay inside the card.
export default function Pod({ color, label, name, isActive, isRolling, diceValue,
  lastRoll = null, onRoll, canRoll, statusText, compact = false, isBot = false, arrowSide = 'right', awaitingCoin = false }: PodProps) {
  const status = statusText ?? (isActive ? (isRolling ? 'Rolling' : canRoll ? (isBot ? 'Bot turn' : 'Roll dice') : 'Your move') : 'Waiting');
  const reduced = useReducedMotion();
  const wiggle = useAnimationControls();
  const awaitingRoll = isActive && canRoll && !isBot && !isRolling;
  // A six is the roll kids cheer for: pop the die and burst gold sparks.
  const rolledSix = isActive && !isRolling && diceValue === 6;

  useEffect(() => {
    if (!awaitingRoll || reduced) return;
    const run = () => { void wiggle.start(WIGGLE); };
    const first = window.setTimeout(run, NUDGE_FIRST_MS);
    const repeat = window.setInterval(run, NUDGE_REPEAT_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(repeat);
      wiggle.stop();
      wiggle.set({ rotate: 0 });
    };
  }, [awaitingRoll, reduced, wiggle]);

  useEffect(() => {
    if (!rolledSix || reduced) return;
    void wiggle.start({ scale: [1, 1.22, 0.96, 1], transition: { duration: 0.5, ease: 'easeOut' } });
  }, [rolledSix, reduced, wiggle]);

  return (
    <div className="player-pod-wrap" style={{ flexDirection: arrowSide === 'left' ? 'row-reverse' : 'row' }}>
    <motion.div className={`player-pod ${compact ? 'player-pod-compact' : ''} ${isActive ? 'player-pod-active' : ''} ${awaitingCoin ? 'player-pod-choosing' : ''}`}
      aria-current={isActive ? 'true' : undefined} style={{ '--player-color': color } as CSSProperties}
      animate={reduced ? undefined : { y: isActive ? -3 : 0, scale: isActive ? 1.03 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
      <div className="player-pod-name"><span className="player-seat-dot" /><span title={name}>{name}</span></div>
      <div className="player-pod-tray">
        <div className="player-pod-identity">
          <Avatar color={color} label={label} size={compact ? 26 : 30} ring={false} isBot={isBot} />
        </div>
        <motion.div className="dice-well" animate={wiggle}>
          <Die value={isActive && diceValue ? diceValue : (lastRoll ?? 1)}
            size={compact ? 34 : 40} active={isActive} rolling={isActive && isRolling}
            onClick={isActive && canRoll ? onRoll : undefined} disabled={!isActive || !canRoll} />
          {rolledSix && !reduced && (
            <span className="six-burst" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--a': `${i * 45}deg` } as CSSProperties} />)}
            </span>
          )}
        </motion.div>
      </div>
      <div className="player-pod-status">{status}</div>
    </motion.div>
    <TurnArrow show={isActive && !awaitingCoin} side={arrowSide} color={color} reduced={!!reduced} />
    </div>
  );
}

// Chevron beside the active card, pointing back at it and bouncing toward
// it for the whole turn. Its slot is always reserved so the card never
// shifts when the turn arrives.
function TurnArrow({ show, side, color, reduced }: { show: boolean; side: 'left' | 'right'; color: string; reduced: boolean }) {
  const pointsLeft = side === 'right';
  const bounce = pointsLeft ? -5 : 5;
  return (
    <motion.span className="turn-arrow" aria-hidden="true"
      style={{ visibility: show ? 'visible' : 'hidden', '--player-color': color } as CSSProperties}
      animate={show && !reduced ? { x: [0, bounce, 0] } : { x: 0 }}
      transition={show && !reduced ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }}>
      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" style={{ transform: pointsLeft ? undefined : 'scaleX(-1)' }}>
        <path d="M11 2.5 L4 8 L11 13.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.span>
  );
}
