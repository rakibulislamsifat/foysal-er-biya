import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX } from 'lucide-react';
import { CountdownTimer } from './components/CountdownTimer';
import { GarlandHeroStage } from './components/GarlandHeroStage';
import { ProgressPreviewControls } from './components/ProgressPreviewControls';
import { WishesSection } from './components/WishesSection';
import {
  getCountdownState,
  getPreviewDetails,
  videoProgressToSlider,
} from './utils/countdown';
import { getMelodyForDay, weddingMelodyPlayer } from './utils/weddingAudio';

const FLOWER_EMOJIS = ['🌸', '🌺', '🌼', '🌹', '🌷', '🪷'];
const DUA_COUNT_KEY = 'foysal-wedding-dua-count-v1';
const BASE_DUA_OFFSET = 142;
const COUNTER_NAMESPACE = 'foysal-er-biya-2027';
const COUNTER_KEY = 'dua';

function loadFallbackDuaCount(): number {
  try {
    const raw = localStorage.getItem(DUA_COUNT_KEY);
    if (raw) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= BASE_DUA_OFFSET) return n;
    }
  } catch {
    // ignore storage errors
  }
  return BASE_DUA_OFFSET;
}

function fireWeddingConfetti() {
  const colors = ['#FDE047', '#F59E0B', '#FB7185', '#E11D48', '#FFFBEB'];

  const flowerShapes =
    typeof confetti.shapeFromText === 'function'
      ? FLOWER_EMOJIS.map((text) => confetti.shapeFromText({ text, scalar: 2.2 }))
      : undefined;

  const fireSideBurst = (particleCount: number, spread: number) => {
    if (flowerShapes && flowerShapes.length > 0) {
      confetti({
        particleCount: Math.round(particleCount * 0.55),
        angle: 52,
        spread,
        startVelocity: 58,
        origin: { x: 0.01, y: 0.72 },
        shapes: flowerShapes,
        scalar: 2.1,
        gravity: 0.85,
        ticks: 290,
      });
      confetti({
        particleCount: Math.round(particleCount * 0.55),
        angle: 128,
        spread,
        startVelocity: 58,
        origin: { x: 0.99, y: 0.72 },
        shapes: flowerShapes,
        scalar: 2.1,
        gravity: 0.85,
        ticks: 290,
      });
    }

    confetti({
      particleCount,
      angle: 58,
      spread: spread + 10,
      startVelocity: 52,
      origin: { x: 0.02, y: 0.74 },
      colors,
      scalar: 1.0,
      ticks: 260,
    });
    confetti({
      particleCount,
      angle: 122,
      spread: spread + 10,
      startVelocity: 52,
      origin: { x: 0.98, y: 0.74 },
      colors,
      scalar: 1.0,
      ticks: 260,
    });
  };

  fireSideBurst(40, 68);
  window.setTimeout(() => fireSideBurst(35, 82), 280);
  window.setTimeout(() => fireSideBurst(40, 76), 600);
}

export const App: React.FC = () => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const countdown = getCountdownState(nowMs);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previewSlider, setPreviewSlider] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duaCount, setDuaCount] = useState<number>(loadFallbackDuaCount);
  const [isMusicOn, setIsMusicOn] = useState(false);

  const hasCelebratedRef = useRef(false);

  // Play daily soft instrumental melody ONLY in Live mode (automatically stops in Preview mode)
  useEffect(() => {
    if (isMusicOn && !isPreviewMode) {
      weddingMelodyPlayer.start(countdown.daysRemainingCeil);
    } else {
      weddingMelodyPlayer.stop();
    }
    return () => {
      weddingMelodyPlayer.stop();
    };
  }, [isMusicOn, isPreviewMode, countdown.daysRemainingCeil]);

  const todayMelody = getMelodyForDay(countdown.daysRemainingCeil);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Fetch global shared Dua counter on mount
  useEffect(() => {
    let active = true;
    fetch(`https://abacus.jasoncameron.dev/get/${COUNTER_NAMESPACE}/${COUNTER_KEY}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { value?: number } | null) => {
        if (active && data && typeof data.value === 'number') {
          const total = BASE_DUA_OFFSET + data.value;
          setDuaCount(total);
          try {
            localStorage.setItem(DUA_COUNT_KEY, String(total));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const previewDetails = getPreviewDetails(previewSlider, nowMs);
  const effectiveSlider = isPreviewMode ? previewSlider : 0;
  const effectiveVideoProgress = isPreviewMode
    ? previewDetails.videoProgress
    : countdown.videoProgress;

  const statusText = isPreviewMode
    ? previewDetails.phaseLabel
    : countdown.isWeddingDay
    ? '১৫ জানুয়ারি, ২০২৭ • বিয়ের দিন'
    : 'সরাসরি কাউন্টডাউন';

  useEffect(() => {
    if (effectiveVideoProgress >= 0.995) {
      if (!hasCelebratedRef.current) {
        hasCelebratedRef.current = true;
        fireWeddingConfetti();
      }
    } else {
      hasCelebratedRef.current = false;
    }
  }, [effectiveVideoProgress]);

  const handlePlaybackProgress = useCallback(
    (vp: number) => {
      setPreviewSlider(videoProgressToSlider(vp, nowMs));
    },
    [nowMs],
  );

  const handlePlaybackEnd = useCallback(() => {
    setIsPlaying(false);
    setPreviewSlider(1);
  }, []);

  const handleSendDua = useCallback(() => {
    fireWeddingConfetti();
    // Optimistically increment immediately, then sync with global shared counter
    setDuaCount((prev) => prev + 1);
    fetch(`https://abacus.jasoncameron.dev/hit/${COUNTER_NAMESPACE}/${COUNTER_KEY}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { value?: number } | null) => {
        if (data && typeof data.value === 'number') {
          const total = BASE_DUA_OFFSET + data.value;
          setDuaCount(total);
          try {
            localStorage.setItem(DUA_COUNT_KEY, String(total));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSliderChange = useCallback((next: number) => {
    setIsPlaying(false);
    setIsPreviewMode(true);
    setPreviewSlider(next);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPreviewMode(true);
    setIsPlaying((prev) => {
      if (!prev && previewSlider >= 0.995) {
        setPreviewSlider(0);
      }
      return !prev;
    });
  }, [previewSlider]);

  const handleResetToLive = useCallback(() => {
    setIsPlaying(false);
    setIsPreviewMode(false);
    setPreviewSlider(0);
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_#5C0A18_0%,_#3B0813_45%,_#22040A_100%)] text-cream flex flex-col">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600 z-50" />

      {/* Floating Daily Instrumental Music Toggle (automatically paused during Preview mode) */}
      <button
        type="button"
        onClick={() => setIsMusicOn((prev) => !prev)}
        aria-label={isMusicOn ? 'মিউজিক বন্ধ করুন' : 'আজকের মৃদু সুর শুনুন'}
        title={
          isPreviewMode
            ? 'প্রিভিউ মোডে সুর বন্ধ থাকে'
            : isMusicOn
            ? `চলছে: ${todayMelody.nameBn}`
            : `আজকের সুর (${todayMelody.nameBn}) চালু করুন`
        }
        className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold shadow-xl backdrop-blur-md transition active:scale-95 cursor-pointer ${
          isMusicOn && !isPreviewMode
            ? 'border-amber-300/70 bg-gradient-to-r from-amber-500/90 to-rose-600/90 text-white'
            : 'border-amber-300/35 bg-[#2B060E]/85 text-amber-200 hover:bg-[#4A0814]'
        }`}
      >
        {isMusicOn && !isPreviewMode ? (
          <>
            <Volume2 className="h-4 w-4 animate-pulse shrink-0" />
            <span>{todayMelody.nameBn}</span>
          </>
        ) : (
          <>
            <VolumeX className="h-4 w-4 shrink-0" />
            <span>{isPreviewMode && isMusicOn ? 'প্রিভিউতে বন্ধ' : 'সুর শুনুন'}</span>
          </>
        )}
      </button>

      <div className="w-full flex flex-col items-center gap-2 sm:gap-3">
        <CountdownTimer
          nowMs={nowMs}
          countdown={countdown}
          isPreviewMode={isPreviewMode}
          previewSlider={previewSlider}
        />

        <GarlandHeroStage
          videoProgress={effectiveVideoProgress}
          isPreviewMode={isPreviewMode}
          isPlaying={isPlaying}
          onPlaybackProgress={handlePlaybackProgress}
          onPlaybackEnd={handlePlaybackEnd}
          statusText={statusText}
        />

        <ProgressPreviewControls
          nowMs={nowMs}
          effectiveSlider={effectiveSlider}
          isPreviewMode={isPreviewMode}
          isPlaying={isPlaying}
          duaCount={duaCount}
          onSendDua={handleSendDua}
          onSliderChange={handleSliderChange}
          onTogglePlay={handleTogglePlay}
          onResetToLive={handleResetToLive}
        />

        <WishesSection onWishPosted={handleSendDua} />
      </div>

      {/* Royal Bangla Footer */}
      <footer className="w-full max-w-4xl mx-auto px-4 pt-4 pb-8 text-center">
        <div className="mx-auto mb-4 h-[1px] w-48 sm:w-72 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
        <p className="font-display text-sm sm:text-base font-semibold text-amber-100/95">
          সকলের দোয়া ও ভালোবাসা একান্ত কাম্য — ফয়সাল ও পরিবার
        </p>
        <p className="mt-1 text-xs text-amber-200/65">
          ১৫ জানুয়ারি, ২০২৭ • জুমাবার
        </p>
      </footer>
    </main>
  );
};

export default App;
