import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import Btn from './ui/Btn';

interface WinnerModalProps {
  isOpen: boolean;
  winnerName: string;
  winnerColor: string;
  stat?: string;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
  rotate: number;
}

// The game's own player colours plus gold; the winner's colour is weighted
// so roughly half of the confetti is theirs.
const PALETTE_COLORS = ['var(--p-red)', 'var(--p-green)', 'var(--p-yellow)', 'var(--p-blue)', 'var(--gold-hi)'];

const WinnerModal: React.FC<WinnerModalProps> = ({ isOpen, winnerName, winnerColor, stat, onPlayAgain, onGoHome }) => {
  const reduced = useReducedMotion();
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const playAgainRef = useRef<HTMLButtonElement | null>(null);
  const goHomeRef = useRef<HTMLButtonElement | null>(null);
  // Where focus lived before the modal opened. Restored on close so
  // keyboard / screen-reader users land back where they were.
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // Generate confetti once each time the modal opens. setState-in-
  // effect is the right tool for "one-shot side-effecting state when
  // an input flips" — the lint rule's blanket warning doesn't fit
  // here, so we scope a disable.
  useEffect(() => {
    if (!isOpen) return;
    const pieces: ConfettiPiece[] = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: Math.random() < 0.45 ? winnerColor : PALETTE_COLORS[Math.floor(Math.random() * PALETTE_COLORS.length)],
      delay: Math.random() * 1.4,
      duration: 2 + Math.random() * 2.5,
      size: 6 + Math.random() * 8,
      rotate: Math.random() * 360,
    }));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConfetti(pieces);

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    // Defer until the modal has mounted + entered.
    const t = setTimeout(() => playAgainRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, [isOpen, winnerColor]);

  // Restore focus when the modal closes. Effect runs after the unmount
  // of the modal body — at that point the previously-focused element
  // is again the right place to land the user.
  useEffect(() => {
    if (isOpen) return;
    const target = previouslyFocused.current;
    if (target && typeof target.focus === 'function') target.focus();
  }, [isOpen]);

  // Keyboard: ESC = Main menu. Tab cycles between the two CTAs (a
  // tiny focus trap — only two focusable elements live in this modal).
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onGoHome();
        return;
      }
      if (e.key === 'Tab') {
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === playAgainRef.current) {
            e.preventDefault();
            goHomeRef.current?.focus();
          }
        } else {
          if (active === goHomeRef.current) {
            e.preventDefault();
            playAgainRef.current?.focus();
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onGoHome]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0" style={{ background: 'rgba(25, 10, 46, 0.78)', backdropFilter: 'blur(12px)' }} />

          {/* Expanding gold ring */}
          <motion.div
            initial={{ scale: 0, opacity: 0.7 }}
            animate={{ scale: reduced ? 1 : 6, opacity: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: 120,
              height: 120,
              borderRadius: '50%',
              border: '3px solid var(--gold)',
              boxShadow: '0 0 40px rgba(222, 179, 71,0.7)',
            }}
          />

          {/* Confetti */}
          {!reduced && confetti.map(p => (
            <motion.div
              key={p.id}
              style={{
                position: 'absolute',
                top: 0,
                left: `${p.x}%`,
                width: p.size,
                height: p.size,
                background: p.color,
                borderRadius: 2,
              }}
              initial={{ y: -20, rotate: p.rotate, opacity: 1 }}
              animate={{ y: '110vh', rotate: p.rotate + 720, opacity: 0 }}
              transition={{ duration: p.duration, delay: p.delay, repeat: 1, ease: 'linear' }}
            />
          ))}

          <motion.div
            className="winner-card relative z-10 mx-4 max-w-sm w-full text-center"
            initial={{ scale: 0.7, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.7, y: 30 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{
              padding: 28,
              borderRadius: 26,
              background: 'radial-gradient(ellipse at 50% 0%, #59406e, #27143f 65%)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div className="winner-eyebrow">A LITTLE LEGEND IS BORN</div>
            <motion.div
              animate={reduced ? {} : { scale: [1, 1.1, 1], rotate: [0, -6, 6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                width: 96,
                height: 96,
                margin: '0 auto 16px',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, var(--gold-hi), var(--gold) 60%, var(--gold-deep))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 48,
                boxShadow: '0 0 40px rgba(222, 179, 71,0.55), inset 0 -8px 16px rgba(0,0,0,0.25)',
              }}
            >🏆</motion.div>

            <div id={titleId} style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 36, lineHeight: 1.05, color: 'var(--ink)', textShadow: `0 2px 24px ${winnerColor}66`, overflowWrap: 'anywhere' }}>{winnerName}</div>
            <div style={{ marginTop: 6, fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--ink-dim)' }}>What a wonderful win.</div>

            {stat && <div style={{ marginTop: 14, fontSize: 13, color: 'var(--ink-dim)' }}>{stat}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 22 }}>
              <Btn variant="primary" fullWidth onClick={onPlayAgain} buttonRef={playAgainRef}>Rematch</Btn>
              <Btn variant="ghost" fullWidth onClick={onGoHome} buttonRef={goHomeRef}>Main menu</Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WinnerModal;
