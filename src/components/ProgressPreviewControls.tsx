import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Calendar,
  CalendarPlus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Flower2,
  Share2,
  Check,
} from 'lucide-react';
import {
  formatShortBanglaDate,
  getPreviewDetails,
  PREVIEW_CEREMONY_SPLIT,
  toBanglaDigits,
  WEDDING_DATE_BN,
  WEDDING_DATE_SHORT_BN,
  WEDDING_ICS_END_UTC,
  WEDDING_ICS_START_UTC,
} from '../utils/countdown';

interface ProgressPreviewControlsProps {
  nowMs: number;
  effectiveSlider: number;
  isPreviewMode: boolean;
  isPlaying: boolean;
  duaCount: number;
  onSendDua: () => void;
  onSliderChange: (nextSlider: number) => void;
  onTogglePlay: () => void;
  onResetToLive: () => void;
}

function openDeviceCalendarReminder() {
  const title = 'ফয়সালের শুভ বিবাহ';
  const details = `${WEDDING_DATE_BN} (দুপুর ১২:০০ – বিকাল ৪:৩০, বাংলাদেশ সময়)। সকলের দোয়া ও উপস্থিতি কাম্য।`;
  const startUtc = WEDDING_ICS_START_UTC;
  const endUtc = WEDDING_ICS_END_UTC;

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/i.test(ua);
  const isMacSafari =
    /Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);

  if (isIOS || isMacSafari) {
    // Opens native Apple Calendar sheet directly without downloading a file
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Foysal Wedding//BN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:foysal-wedding-2027-01-15@foysalerbiya',
      'DTSTAMP:20261207T150000Z',
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:${details}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    window.location.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`;
    return;
  }

  // Android / Windows / Desktop Chrome -> opens Google Calendar app or web directly (no download)
  const gcalUrl = new URL('https://calendar.google.com/calendar/render');
  gcalUrl.searchParams.set('action', 'TEMPLATE');
  gcalUrl.searchParams.set('text', title);
  gcalUrl.searchParams.set('dates', `${startUtc}/${endUtc}`);
  gcalUrl.searchParams.set('details', details);
  gcalUrl.searchParams.set('ctz', 'Asia/Dhaka');

  window.open(gcalUrl.toString(), '_blank', 'noopener,noreferrer');
}

export const ProgressPreviewControls: React.FC<ProgressPreviewControlsProps> = ({
  nowMs,
  effectiveSlider,
  isPreviewMode,
  isPlaying,
  duaCount,
  onSendDua,
  onSliderChange,
  onTogglePlay,
  onResetToLive,
}) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleShareInvitation = async () => {
    const shareUrl = 'https://foysal-er-biya.vercel.app/';
    const shareText = `ফয়সালের শুভ বিবাহ — ${WEDDING_DATE_BN} (দুপুর ১২:০০ – বিকাল ৪:৩০)। দোয়া ও ভালোবাসা জানাতে ভিজিট করুন:`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `ফয়সালের শুভ বিবাহ • ${WEDDING_DATE_BN}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported; fallback to WhatsApp/clipboard
      }
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const sliderPct = Math.round(effectiveSlider * 100);
  const { phaseLabel } = getPreviewDetails(effectiveSlider, nowMs);
  const splitPct = Math.round(PREVIEW_CEREMONY_SPLIT * 100);
  const todayLabel = formatShortBanglaDate(nowMs);

  return (
    <section
      aria-label="অতিথি অ্যাকশন ও বিয়ের প্রিভিউ কন্ট্রোল"
      className="w-full max-w-4xl mx-auto px-3 sm:px-4 mt-4"
    >
      {/* Mobile-First Thumb-Friendly Action Bar */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-3">
        {/* #2: Primary Hero CTA — Full width on mobile */}
        <button
          type="button"
          onClick={onSendDua}
          className="col-span-2 sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 px-5 py-3 sm:py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-600/30 transition active:scale-95 cursor-pointer touch-manipulation"
        >
          <Flower2 className="h-4 w-4 shrink-0" />
          <span>দোয়া ও ফুল ছিটিয়ে দিন</span>
          <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-semibold">
            {toBanglaDigits(duaCount)}
          </span>
        </button>

        {/* #5: OS-Aware Direct Calendar Reminder */}
        <button
          type="button"
          onClick={openDeviceCalendarReminder}
          className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl border border-amber-300/35 bg-[#3B0813]/85 hover:bg-[#4F0C1B] px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 shadow-md backdrop-blur-md transition active:scale-95 cursor-pointer touch-manipulation"
        >
          <CalendarPlus className="h-4 w-4 text-amber-300 shrink-0" />
          <span>রিমাইন্ডার</span>
        </button>

        {/* Share Invitation Button */}
        <button
          type="button"
          onClick={handleShareInvitation}
          className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl border border-amber-300/35 bg-[#3B0813]/85 hover:bg-[#4F0C1B] px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 shadow-md backdrop-blur-md transition active:scale-95 cursor-pointer touch-manipulation"
        >
          {copiedShare ? (
            <>
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>কপি হয়েছে!</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4 text-amber-300 shrink-0" />
              <span>শেয়ার করুন</span>
            </>
          )}
        </button>

        {/* #6: Clean Guest Mode Toggle for Preview Slider */}
        <button
          type="button"
          onClick={() => setIsPreviewOpen((prev) => !prev)}
          aria-expanded={isPreviewOpen}
          className="col-span-2 sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/25 bg-[#2B060E]/75 hover:bg-[#3B0813] px-4 py-2.5 text-xs sm:text-sm font-medium text-amber-200/90 backdrop-blur-md transition cursor-pointer touch-manipulation"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>অনুষ্ঠানের প্রিভিউ দেখুন</span>
          {isPreviewOpen ? (
            <ChevronUp className="h-4 w-4 text-amber-300" />
          ) : (
            <ChevronDown className="h-4 w-4 text-amber-300" />
          )}
        </button>
      </div>

      {/* Collapsible Time-Travel Preview Panel */}
      <AnimatePresence initial={false}>
        {isPreviewOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-amber-300/25 bg-[#3B0813]/75 p-3.5 sm:p-5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                  <h2 className="font-display text-sm sm:text-base font-semibold text-amber-100">
                    বিয়ের প্রিভিউ
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-medium text-amber-200 border border-amber-300/25">
                    <Calendar className="h-3 w-3 text-amber-300" />
                    {phaseLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-4 py-2 text-xs sm:text-sm font-semibold text-[#2B060E] shadow-md shadow-amber-500/25 transition active:scale-[0.98] cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5 fill-current" />
                        থামান
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        পুরো অনুষ্ঠান দেখুন
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onResetToLive}
                    disabled={!isPreviewMode && !isPlaying}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300/30 bg-[#4A0814]/80 hover:bg-[#5E0B1A] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2 text-xs sm:text-sm font-medium text-amber-100 transition cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    আজকের তারিখে ফিরুন
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs font-medium text-amber-200/80 whitespace-nowrap">
                  আজ ({todayLabel})
                </span>
                <div className="relative flex-1 flex items-center">
                  <div
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 h-3.5 w-[2px] bg-amber-200/70 rounded-full z-0"
                    style={{ left: `${splitPct}%` }}
                    title={`${WEDDING_DATE_SHORT_BN}, দুপুর ১২:০০ — বিয়ের অনুষ্ঠান শুরু`}
                  />
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(effectiveSlider * 1000)}
                    onChange={(e) => onSliderChange(Number(e.target.value) / 1000)}
                    aria-label={`আজ থেকে ${WEDDING_DATE_SHORT_BN}-এর প্রিভিউ স্লাইডার`}
                    className="wedding-slider relative z-10 w-full"
                    style={{
                      background: `linear-gradient(to right, #F59E0B 0%, #FBBF24 ${sliderPct}%, rgba(253, 248, 240, 0.16) ${sliderPct}%, rgba(253, 248, 240, 0.16) 100%)`,
                      borderRadius: '9999px',
                      height: '8px',
                    }}
                  />
                </div>
                <span className="text-xs font-semibold text-amber-300 whitespace-nowrap">
                  {WEDDING_DATE_SHORT_BN}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
