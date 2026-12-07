import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { WEDDING_DATE_BN } from '../utils/countdown';

const SESSION_KEY = 'foysal-envelope-revealed-v1';

export const EnvelopeReveal: React.FC = () => {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return true;
    }
  });
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const openTimer = window.setTimeout(() => {
      setOpening(true);
    }, 380);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // ignore
      }
    }, 1450);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden flex"
      >
        {/* Left Royal Panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: opening ? '-102%' : '0%' }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-1/2 bg-[linear-gradient(135deg,#3A0712_0%,#580B1C_55%,#26040B_100%)] border-r border-amber-300/60 shadow-[10px_0_40px_rgba(0,0,0,0.7)]"
        >
          <div className="absolute inset-y-4 left-4 right-2 border-l border-t border-b border-amber-300/25 rounded-l-2xl" />
        </motion.div>

        {/* Right Royal Panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: opening ? '102%' : '0%' }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-1/2 bg-[linear-gradient(225deg,#3A0712_0%,#580B1C_55%,#26040B_100%)] border-l border-amber-300/60 shadow-[-10px_0_40px_rgba(0,0,0,0.7)]"
        >
          <div className="absolute inset-y-4 right-4 left-2 border-r border-t border-b border-amber-300/25 rounded-r-2xl" />
        </motion.div>

        {/* Center Golden Wax Seal & Invitation Crest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={
            opening
              ? { opacity: 0, scale: 1.18, y: -12 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: opening ? 0.45 : 0.35, ease: 'easeOut' }}
          className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border-2 border-amber-200/80 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-[0_0_50px_rgba(251,191,36,0.65)]">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-amber-100/60 bg-[#4A0814]/85">
              <Heart className="h-7 w-7 sm:h-8 sm:w-8 text-amber-300 fill-amber-300" />
            </div>
          </div>
          <p className="mt-4 font-display text-lg sm:text-2xl font-bold text-[#FFF7E6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            ফয়সালের শুভ বিবাহ
          </p>
          <p className="mt-0.5 text-xs sm:text-sm font-medium text-amber-200/90">
            {WEDDING_DATE_BN}
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
