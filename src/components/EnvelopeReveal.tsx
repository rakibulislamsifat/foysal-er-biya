import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Heart, Scissors, Sparkles } from 'lucide-react';
import { WEDDING_DATE_BN } from '../utils/countdown';

const SESSION_KEY = 'foysal-envelope-revealed-v2';

function fireWelcomePetals() {
  const colors = ['#FDE047', '#F59E0B', '#FB7185', '#FFFBEB'];
  const flowerShapes =
    typeof confetti.shapeFromText === 'function'
      ? ['🌸', '🌺', '🌼', '🌹'].map((text) =>
          confetti.shapeFromText({ text, scalar: 1.9 }),
        )
      : undefined;

  const burst = (angle: number, x: number) => {
    if (flowerShapes?.length) {
      confetti({
        particleCount: 14,
        angle,
        spread: 60,
        startVelocity: 46,
        origin: { x, y: 0.65 },
        shapes: flowerShapes,
        scalar: 1.8,
        gravity: 0.85,
        ticks: 220,
      });
    }
    confetti({
      particleCount: 22,
      angle,
      spread: 65,
      startVelocity: 44,
      origin: { x, y: 0.65 },
      colors,
      scalar: 0.9,
      ticks: 200,
    });
  };

  burst(55, 0.02);
  burst(125, 0.98);
}

/**
 * Grand Ribbon-Cutting & Velvet Curtain Inauguration ("শো-রুম উদ্বোধন" style).
 * 100% pure CSS/SVG GPU-accelerated (0 KB extra assets) so it runs smoothly even on slow internet.
 */
export const EnvelopeReveal: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [phase, setPhase] = useState<'ready' | 'cut' | 'open'>('ready');

  useEffect(() => {
    if (!visible) return;

    const cutTimer = window.setTimeout(() => setPhase('cut'), 520);
    const openTimer = window.setTimeout(() => {
      setPhase('open');
      fireWelcomePetals();
    }, 980);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore
      }
    }, 2200);

    return () => {
      window.clearTimeout(cutTimer);
      window.clearTimeout(openTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  const isCut = phase === 'cut' || phase === 'open';
  const isOpen = phase === 'open';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden flex"
    >
      {/* Left Velvet Curtain with subtle vertical folds */}
      <motion.div
        initial={{ x: '0%', scaleX: 1 }}
        animate={isOpen ? { x: '-104%', scaleX: 0.9 } : { x: '0%', scaleX: 1 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformOrigin: 'left center',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.05) 26px, rgba(255,255,255,0.04) 44px, rgba(0,0,0,0.26) 64px), linear-gradient(135deg, #4A0816 0%, #6D1024 48%, #26040B 100%)',
        }}
        className="relative h-full w-1/2 border-r-2 border-amber-300/75 shadow-[14px_0_50px_rgba(0,0,0,0.75)]"
      >
        <div className="absolute inset-y-4 left-4 right-3 border-l border-t border-b border-amber-300/25 rounded-l-2xl" />
      </motion.div>

      {/* Right Velvet Curtain with subtle vertical folds */}
      <motion.div
        initial={{ x: '0%', scaleX: 1 }}
        animate={isOpen ? { x: '104%', scaleX: 0.9 } : { x: '0%', scaleX: 1 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformOrigin: 'right center',
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.26) 0px, rgba(255,255,255,0.04) 22px, rgba(0,0,0,0.05) 42px, rgba(0,0,0,0.28) 64px), linear-gradient(225deg, #4A0816 0%, #6D1024 48%, #26040B 100%)',
        }}
        className="relative h-full w-1/2 border-l-2 border-amber-300/75 shadow-[-14px_0_50px_rgba(0,0,0,0.75)]"
      >
        <div className="absolute inset-y-4 right-4 left-3 border-r border-t border-b border-amber-300/25 rounded-r-2xl" />
      </motion.div>

      {/* Horizontal Inauguration Satin Ribbon — Left Half */}
      <motion.div
        initial={{ x: '0%', rotate: 0, opacity: 1 }}
        animate={
          isCut
            ? { x: '-105%', rotate: -6, y: 24, opacity: 0.2 }
            : { x: '0%', rotate: 0, y: 0, opacity: 1 }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left center' }}
        className="absolute left-0 top-1/2 -translate-y-1/2 h-4 sm:h-5 w-1/2 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-400 border-y border-amber-100/80 shadow-[0_4px_24px_rgba(251,191,36,0.55)]"
      />

      {/* Horizontal Inauguration Satin Ribbon — Right Half */}
      <motion.div
        initial={{ x: '0%', rotate: 0, opacity: 1 }}
        animate={
          isCut
            ? { x: '105%', rotate: 6, y: 24, opacity: 0.2 }
            : { x: '0%', rotate: 0, y: 0, opacity: 1 }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'right center' }}
        className="absolute right-0 top-1/2 -translate-y-1/2 h-4 sm:h-5 w-1/2 bg-gradient-to-l from-amber-500 via-amber-300 to-amber-400 border-y border-amber-100/80 shadow-[0_4px_24px_rgba(251,191,36,0.55)]"
      />

      {/* Center Inauguration Crest, Scissors & Sparkle Flash */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={
          isOpen
            ? { opacity: 0, scale: 1.25, y: -16 }
            : isCut
            ? { opacity: 1, scale: 1.08 }
            : { opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
      >
        {/* Top Bismillah */}
        <p className="mb-3 font-display text-xs sm:text-sm font-semibold text-amber-200/95 tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          বিসমিল্লাহির রাহমানির রাহিম
        </p>

        {/* Golden Ribbon Bow / Seal */}
        <div className="relative flex items-center justify-center">
          {/* Celebratory Sparkle Burst right when ribbon is cut */}
          {isCut && (
            <motion.div
              initial={{ opacity: 0.9, scale: 0.5 }}
              animate={{ opacity: 0, scale: 2.2 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="absolute h-24 w-24 rounded-full border-2 border-amber-200/80 shadow-[0_0_40px_rgba(253,224,71,0.9)]"
            />
          )}

          <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-amber-100/90 bg-gradient-to-br from-amber-200 via-amber-500 to-amber-700 shadow-[0_0_55px_rgba(251,191,36,0.75)]">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-amber-100/60 bg-[#4A0814]/90">
              {isCut ? (
                <Sparkles className="h-7 w-7 sm:h-8 sm:w-8 text-amber-300" />
              ) : (
                <Heart className="h-7 w-7 sm:h-8 sm:w-8 text-amber-300 fill-amber-300" />
              )}
            </div>
          </div>

          {/* Animated Golden Scissors Snipping the Ribbon */}
          <motion.div
            initial={{ x: 42, y: -32, rotate: -35, opacity: 0 }}
            animate={
              isCut
                ? { x: -16, y: 12, rotate: -10, opacity: 0 }
                : { x: 20, y: -14, rotate: -25, opacity: 1 }
            }
            transition={{ duration: 0.45, ease: 'easeInOut' }}
            className="absolute -right-4 -top-2 rounded-full bg-[#2B060E]/90 p-2 border border-amber-300/70 shadow-lg"
          >
            <Scissors className="h-5 w-5 text-amber-300" />
          </motion.div>
        </div>

        <p className="mt-4 font-display text-xl sm:text-3xl font-bold text-[#FFF8EB] drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
          ফয়সালের শুভ বিবাহ
        </p>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-amber-200/95">
          {WEDDING_DATE_BN}
        </p>
      </motion.div>
    </div>
  );
};
