import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, Maximize2, Minimize2, Loader2 } from 'lucide-react';
import { clamp, WEDDING_DATE_BN } from '../utils/countdown';
import { RoyalCornerOrnaments } from './RoyalCornerOrnaments';

interface GarlandHeroStageProps {
  /** Video progress in [0.0, 1.0] */
  videoProgress: number;
  isPreviewMode: boolean;
  isPlaying: boolean;
  onPlaybackProgress?: (videoProgress: number) => void;
  onPlaybackEnd?: () => void;
  statusText: string;
}

const FINALE_MESSAGES: { title: string; subtitle: string }[] = [
  {
    title: 'শুভ বিবাহ! ফয়সালের নতুন জীবনের শুভ সূচনা',
    subtitle: 'দুটি মনের সুন্দর বন্ধনে শুরু হোক আজীবনের এক মধুর পথচলা',
  },
  {
    title: 'অনেক অনেক দোয়া ও শুভকামনা রইল',
    subtitle: 'আল্লাহ তায়ালা আপনাদের দাম্পত্য জীবন সুখ, শান্তি ও বরকতে ভরিয়ে দিন',
  },
  {
    title: 'ভালোবাসা আর হাসিতে ভরে উঠুক প্রতিটি দিন',
    subtitle: 'সুখে-দুঃখে সারাজীবন একসাথে পাশে থাকার এক সুন্দর অঙ্গীকার',
  },
  {
    title: 'বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা',
    subtitle: 'একসাথে কাটুক সারা জীবন আনন্দ, সম্মান ও ভালোবাসায়',
  },
  {
    title: 'নতুন সংসার হোক শান্তি ও ভালোবাসার নীড়',
    subtitle: 'ফয়সাল ও তার জীবনসঙ্গীর জন্য রইল হৃদয় নিংড়ানো শুভেচ্ছা',
  },
  {
    title: 'চিরসুখী হোক এই সুন্দর জুটি',
    subtitle: `${WEDDING_DATE_BN} • সকলের দোয়া ও ভালোবাসায় আলোকিত হোক আগামীর দিনগুলো`,
  },
];

const FLOATING_PETALS = [
  { id: 1, left: '12%', delay: 0, duration: 9, color: '#FB7185', size: 10 },
  { id: 2, left: '28%', delay: 2.2, duration: 11, color: '#FBBF24', size: 9 },
  { id: 3, left: '46%', delay: 4.5, duration: 10, color: '#F43F5E', size: 11 },
  { id: 4, left: '65%', delay: 1.4, duration: 12, color: '#F59E0B', size: 9 },
  { id: 5, left: '82%', delay: 3.6, duration: 9.5, color: '#FDA4AF', size: 10 },
  { id: 6, left: '91%', delay: 5.8, duration: 11.5, color: '#FCD34D', size: 8 },
];

const TWINKLE_LIGHTS = [
  { id: 1, left: '16%', top: '18%', delay: 0.2, duration: 3.2 },
  { id: 2, left: '34%', top: '12%', delay: 1.1, duration: 2.8 },
  { id: 3, left: '52%', top: '15%', delay: 0.7, duration: 3.6 },
  { id: 4, left: '72%', top: '20%', delay: 1.8, duration: 3.0 },
  { id: 5, left: '86%', top: '14%', delay: 0.5, duration: 3.4 },
];

export const GarlandHeroStage: React.FC<GarlandHeroStageProps> = ({
  videoProgress,
  isPlaying,
  onPlaybackProgress,
  onPlaybackEnd,
  statusText,
}) => {
  const fullscreenWrapperRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState<number>(10.4);
  const [isReady, setIsReady] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCssExpanded, setIsCssExpanded] = useState(false);

  const clamped = clamp(videoProgress, 0, 1);
  const isComplete = clamped >= 0.995;

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      setIsCssExpanded(false);
      return;
    }

    if (isCssExpanded) {
      setIsCssExpanded(false);
      return;
    }

    const el = fullscreenWrapperRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback to CSS fullscreen (e.g. iOS Safari)
      }
    }
    setIsCssExpanded(true);
  }, [isCssExpanded]);

  const activeFullscreen = isFullscreen || isCssExpanded;

  // Native hardware-accelerated playback when "পুরো অনুষ্ঠান দেখুন" is active
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      if (clamped >= 0.99) {
        video.currentTime = 0;
      }
      video.playbackRate = 0.55;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying]);

  // Seek only when NOT playing natively (e.g. live countdown or manual slider drag)
  useEffect(() => {
    if (isPlaying) return;
    const video = videoRef.current;
    if (!video || !duration || video.seeking) return;

    const targetTime = clamp(clamped, 0, 0.998) * duration;
    if (Math.abs(video.currentTime - targetTime) > 0.04) {
      video.currentTime = targetTime;
    }
  }, [clamped, duration, isReady, isPlaying]);

  useEffect(() => {
    if (!isComplete) {
      setMessageIndex(0);
      return;
    }

    const id = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % FINALE_MESSAGES.length);
    }, 3600);

    return () => window.clearInterval(id);
  }, [isComplete]);

  const currentMessage = FINALE_MESSAGES[messageIndex];

  return (
    <section
      ref={fullscreenWrapperRef}
      aria-label="বিয়ের ইন্টারেক্টিভ স্টেজ"
      className={
        activeFullscreen
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#1B0308] p-2 sm:p-6'
          : 'relative w-full max-w-6xl mx-auto px-2 sm:px-4'
      }
    >
      <div
        className={`relative overflow-hidden border border-amber-300/35 bg-[#3B0813] shadow-[0_24px_80px_rgba(0,0,0,0.65)] aspect-[16/9] ${
          activeFullscreen
            ? 'w-full max-w-[177.78vh] max-h-full rounded-xl sm:rounded-3xl'
            : 'w-full rounded-2xl sm:rounded-3xl'
        }`}
      >
        <RoyalCornerOrnaments />

        {/* Fullscreen View Toggle Button */}
        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={activeFullscreen ? 'ফুল-স্ক্রিন বন্ধ করুন' : 'ফুল-স্ক্রিন দেখুন'}
          title={activeFullscreen ? 'ফুল-স্ক্রিন বন্ধ করুন' : 'ফুল-স্ক্রিন দেখুন'}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-40 inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-amber-300/40 bg-[#2B060E]/75 hover:bg-[#4A0814] text-amber-200 hover:text-amber-100 shadow-lg backdrop-blur-md transition active:scale-90 cursor-pointer"
        >
          {activeFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>

        {/* Subtle Slow Breathing / Ken Burns Zoom */}
        <motion.div
          animate={{ scale: [1, 1.028, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full"
        >
          <video
            ref={videoRef}
            src="/assets/wedding-journey.mp4"
            poster="/assets/wedding-poster.jpg"
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (vid.duration && Number.isFinite(vid.duration)) {
                setDuration(vid.duration);
              }
              setIsReady(true);
              if (vid.readyState >= 1) {
                vid.currentTime = clamp(clamped, 0, 0.998) * (vid.duration || 10.4);
              }
            }}
            onLoadedData={(e) => {
              const vid = e.currentTarget;
              const target = clamp(clamped, 0, 0.998) * (vid.duration || 10.4);
              // Unlock iOS Safari video frame rendering with a silent play->pause
              if (!isPlaying) {
                vid
                  .play()
                  .then(() => {
                    vid.pause();
                    vid.currentTime = target;
                  })
                  .catch(() => {
                    if (!vid.seeking) vid.currentTime = target;
                  });
              }
            }}
            onTimeUpdate={(e) => {
              if (!isPlaying) return;
              const vid = e.currentTarget;
              const d = vid.duration || duration || 10.4;
              onPlaybackProgress?.(clamp(vid.currentTime / d, 0, 1));
            }}
            onEnded={() => {
              if (isPlaying) {
                onPlaybackProgress?.(1);
                onPlaybackEnd?.();
              }
            }}
            className="h-full w-full object-cover object-center select-none pointer-events-none"
          />
        </motion.div>

        {/* Living Twinkling Fairy-Light Bokeh */}
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {TWINKLE_LIGHTS.map((light) => (
            <motion.span
              key={light.id}
              style={{ left: light.left, top: light.top }}
              animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.85, 1.3, 0.85] }}
              transition={{
                duration: light.duration,
                delay: light.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-amber-200 blur-[1.5px] shadow-[0_0_12px_rgba(253,224,71,0.9)]"
            />
          ))}

          {FLOATING_PETALS.map((petal) => (
            <motion.span
              key={petal.id}
              style={{
                left: petal.left,
                width: petal.size,
                height: petal.size * 0.7,
                backgroundColor: petal.color,
              }}
              initial={{ y: '-8%', x: 0, rotate: 0, opacity: 0 }}
              animate={{
                y: ['0%', '108%'],
                x: [0, 18, -14, 10],
                rotate: [0, 140, 290],
                opacity: [0, 0.65, 0.55, 0],
              }}
              transition={{
                duration: petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="absolute top-0 rounded-full blur-[0.3px]"
            />
          ))}
        </div>

        {/* Warm ambient vignette & celebratory golden aura */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#2B060E]/70 via-transparent to-[#2B060E]/20" />
        {isComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.25)_0%,transparent_68%)]"
          />
        )}

        {/* Clean Date/Status Pill + Loading Indicator */}
        {!isComplete && (
          <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 flex items-center gap-2 rounded-full border border-amber-300/35 bg-[#2B060E]/85 px-3.5 py-1.5 text-xs font-medium text-amber-100 backdrop-blur-md">
            {isReady ? (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            ) : (
              <Loader2 className="h-3.5 w-3.5 text-amber-400 animate-spin" />
            )}
            <span>{isReady ? statusText : 'লোড হচ্ছে...'}</span>
          </div>
        )}

        {/* Rotating Jan 15 Wedding Day Finale Messages */}
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-5 z-20 flex justify-center px-3"
          >
            <div className="inline-flex items-center gap-3 rounded-2xl border border-amber-300/65 bg-gradient-to-r from-[#4A0814]/92 via-[#7A1026]/92 to-[#4A0814]/92 px-5 py-2.5 sm:px-7 sm:py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-md max-w-2xl">
              <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-rose-400 fill-rose-400 animate-pulse shrink-0" />
              <div className="text-center min-h-[42px] sm:min-h-[48px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={messageIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.45, ease: 'easeInOut' }}
                  >
                    <p className="font-display text-sm sm:text-lg font-bold text-[#FFF7E6] leading-snug">
                      {currentMessage.title}
                    </p>
                    <p className="text-[11px] sm:text-xs font-medium text-amber-200/95 mt-0.5">
                      {currentMessage.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-300 shrink-0" />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
