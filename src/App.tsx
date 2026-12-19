import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { CountdownTimer } from './components/CountdownTimer';
import { GarlandHeroStage } from './components/GarlandHeroStage';
import { ProgressPreviewControls } from './components/ProgressPreviewControls';
import { EnvelopeReveal } from './components/EnvelopeReveal';
import {
  getCountdownState,
  getPreviewDetails,
  videoProgressToSlider,
  WEDDING_DATE_BN,
  WEDDING_FULL_DATE_BN,
} from './utils/countdown';
import { fireWeddingPetals } from './utils/weddingPetals';

const WishesSection = React.lazy(() =>
  import('./components/WishesSection').then((m) => ({ default: m.WishesSection })),
);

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

export const App: React.FC = () => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const countdown = getCountdownState(nowMs);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previewSlider, setPreviewSlider] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duaCount, setDuaCount] = useState<number>(loadFallbackDuaCount);

  const hasCelebratedRef = useRef(false);
  const serverOffsetRef = useRef(0);

  useEffect(() => {
    document.title = `ফয়সালের বিয়ে — ${WEDDING_DATE_BN}`;
  }, []);

  // #4: Sync clock with HTTP server Date header to correct wrong device clocks
  useEffect(() => {
    let active = true;
    const t0 = Date.now();
    fetch('/', { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        const dateHeader = res.headers.get('date');
        if (!active || !dateHeader) return;
        const t1 = Date.now();
        const serverMs = new Date(dateHeader).getTime();
        if (Number.isFinite(serverMs)) {
          const rttHalf = (t1 - t0) / 2;
          const offset = serverMs + rttHalf - t1;
          // Apply offset if drift is > 2 seconds
          if (Math.abs(offset) > 2000) {
            serverOffsetRef.current = offset;
            setNowMs(Date.now() + offset);
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now() + serverOffsetRef.current);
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
    ? `${WEDDING_DATE_BN} • বিয়ের দিন`
    : 'সরাসরি কাউন্টডাউন';

  useEffect(() => {
    if (effectiveVideoProgress >= 0.995) {
      if (!hasCelebratedRef.current) {
        hasCelebratedRef.current = true;
        fireWeddingPetals();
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
    // Subtle haptic feedback on supported mobile devices (e.g. Android)
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(30);
    }
    fireWeddingPetals();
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
      <EnvelopeReveal />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600 z-50" />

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

        <Suspense fallback={null}>
          <WishesSection onWishPosted={handleSendDua} />
        </Suspense>
      </div>

      {/* Royal Bangla Footer */}
      <footer className="w-full max-w-4xl mx-auto px-4 pt-4 pb-8 text-center">
        <div className="mx-auto mb-4 h-[1px] w-48 sm:w-72 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
        <p className="font-display text-sm sm:text-base font-semibold text-amber-100/95">
          সকলের দোয়া ও ভালোবাসা একান্ত কাম্য — ফয়সাল ও পরিবার
        </p>
        <p className="mt-1 text-xs text-amber-200/65">
          {WEDDING_FULL_DATE_BN}
        </p>
      </footer>
      <Analytics />
    </main>
  );
};

export default App;
