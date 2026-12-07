import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Heart, Clock } from 'lucide-react';
import {
  CountdownState,
  formatLiveBstDateTime,
  getBanglaCalendarDate,
  getDailyWeddingQuote,
  getEnglishDateInBangla,
  getHijriCalendarDate,
  getPreviewDetails,
  toBanglaDigits,
  WEDDING_FULL_DATE_BN,
} from '../utils/countdown';

interface CountdownTimerProps {
  nowMs: number;
  countdown: CountdownState;
  isPreviewMode: boolean;
  previewSlider: number;
}

interface TimeUnitCardProps {
  value: number;
  label: string;
}

const TimeUnitCard: React.FC<TimeUnitCardProps> = ({ value, label }) => {
  const formatted = toBanglaDigits(String(value).padStart(2, '0'));

  return (
    <div className="relative flex flex-col items-center justify-center rounded-xl sm:rounded-2xl border border-amber-300/40 bg-gradient-to-b from-[#4B0B19]/85 to-[#2D050D]/90 px-2 py-2.5 sm:px-6 sm:py-4 shadow-[0_10px_32px_rgba(0,0,0,0.45)] backdrop-blur-md w-full sm:min-w-[104px] overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />

      <div className="relative h-10 sm:h-14 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: 'var(--font-digits)' }}
            className="text-[26px] sm:text-5xl font-bold leading-none tracking-wide text-[#FFF8EA] drop-shadow-[0_2px_10px_rgba(251,191,36,0.4)]"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>

      <span className="mt-1 text-[11px] sm:text-sm font-semibold text-amber-300/95">
        {label}
      </span>
    </div>
  );
};

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  nowMs,
  countdown,
  isPreviewMode,
  previewSlider,
}) => {
  const preview = getPreviewDetails(previewSlider, nowMs);
  const showWeddingDayBanner = isPreviewMode
    ? preview.isWeddingDay
    : countdown.isWeddingDay;

  const displayDaysRemaining = isPreviewMode
    ? preview.daysRemaining
    : countdown.daysRemainingCeil;

  const liveNowFormatted = formatLiveBstDateTime(nowMs);
  const banglaDate = getBanglaCalendarDate(nowMs);
  const hijriDate = getHijriCalendarDate(nowMs);
  const englishDate = getEnglishDateInBangla(nowMs);
  const dailyQuote = getDailyWeddingQuote(displayDaysRemaining, showWeddingDayBanner);

  return (
    <header className="w-full max-w-4xl mx-auto flex flex-col items-center text-center px-3 pt-3 pb-2 sm:pt-6 sm:pb-4">
      {/* Top 3-Calendar Strip: Bangla, Arabic (Hijri), English — compact on mobile */}
      <div className="mb-2.5 flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-[10px] sm:text-xs">
        <span className="rounded-full border border-amber-300/25 bg-[#3B0813]/75 px-2.5 py-0.5 sm:px-3 sm:py-1 text-amber-100/95 backdrop-blur-md">
          <strong className="text-amber-300 font-semibold">বাংলা:</strong> {banglaDate}
        </span>
        <span className="rounded-full border border-amber-300/25 bg-[#3B0813]/75 px-2.5 py-0.5 sm:px-3 sm:py-1 text-amber-100/95 backdrop-blur-md">
          <strong className="text-amber-300 font-semibold">আরবি:</strong> {hijriDate}
        </span>
        <span className="rounded-full border border-amber-300/25 bg-[#3B0813]/75 px-2.5 py-0.5 sm:px-3 sm:py-1 text-amber-100/95 backdrop-blur-md">
          <strong className="text-amber-300 font-semibold">ইংরেজি:</strong> {englishDate}
        </span>
      </div>

      <div
        className={`inline-flex min-h-[34px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-semibold backdrop-blur-md shadow-lg transition-colors duration-300 ${
          showWeddingDayBanner
            ? 'border-amber-300/70 bg-gradient-to-r from-amber-500/30 via-rose-600/30 to-amber-500/30 text-amber-100'
            : 'border-amber-400/35 bg-[#4A0814]/80 text-amber-200'
        }`}
      >
        {showWeddingDayBanner ? (
          <>
            <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-400 fill-rose-400 animate-pulse" />
            <span>আজ ফয়সালের বিয়ের দিন! শুভ বিবাহ!</span>
            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300" />
          </>
        ) : (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
            </span>
            <span>
              বিয়ের আর মাত্র {toBanglaDigits(displayDaysRemaining)} দিন বাকি
            </span>
            {isPreviewMode && (
              <span className="ml-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300 border border-amber-300/30">
                প্রিভিউ
              </span>
            )}
          </>
        )}
      </div>

      <h1 className="mt-3 sm:mt-3.5 font-display text-3xl sm:text-5xl lg:text-[54px] font-bold leading-snug bg-gradient-to-r from-[#FFF7E6] via-[#FDE68A] to-[#FFF7E6] bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        ফয়সালের বিয়ে
      </h1>
      <p className="mt-0.5 font-display text-sm sm:text-lg font-semibold text-amber-200/90">
        {WEDDING_FULL_DATE_BN}
      </p>

      {/* Live Current Time — fixed height & tabular layout so video never shifts */}
      <div className="mt-2 inline-flex min-h-[30px] items-center justify-center gap-1.5 rounded-full border border-amber-300/25 bg-[#2B060E]/70 px-3.5 py-1 text-[11px] sm:text-sm font-medium text-amber-100/90 whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
        <span>এখন: {liveNowFormatted}</span>
      </div>

      <div className="mt-3 sm:mt-5 w-full max-w-sm sm:max-w-lg grid grid-cols-4 gap-2 sm:gap-4">
        <TimeUnitCard value={isPreviewMode ? displayDaysRemaining : countdown.days} label="দিন" />
        <TimeUnitCard value={isPreviewMode ? 0 : countdown.hours} label="ঘণ্টা" />
        <TimeUnitCard value={isPreviewMode ? 0 : countdown.minutes} label="মিনিট" />
        <TimeUnitCard value={isPreviewMode ? 0 : countdown.seconds} label="সেকেন্ড" />
      </div>

      {/* Daily Islamic / Heartfelt Wedding Quote — fixed height container */}
      <div className="mt-3.5 min-h-[44px] sm:min-h-[48px] flex items-center justify-center px-2">
        <p className="max-w-2xl text-xs sm:text-sm italic text-amber-100/80 leading-relaxed">
          {dailyQuote}
        </p>
      </div>
    </header>
  );
};
