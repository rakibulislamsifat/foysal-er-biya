// শুধু এখানে বিয়ের তারিখ (YYYY-MM-DD) পরিবর্তন করলেই পুরো ওয়েবসাইটে অটোমেটিক আপডেট হয়ে যাবে
export const WEDDING_DATE_YMD = '2027-01-15';

export const WEDDING_TARGET_ISO = `${WEDDING_DATE_YMD}T00:00:00+06:00`;
export const CEREMONY_NOON_ISO = `${WEDDING_DATE_YMD}T12:00:00+06:00`;
export const CEREMONY_END_ISO = `${WEDDING_DATE_YMD}T16:30:00+06:00`;
export const JOURNEY_START_ISO = '2026-12-07T21:09:00+06:00';

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const HIJRI_MONTHS_BN = [
  'মহররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জমাদিউল আউয়াল',
  'জমাদিউস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

const BANGLA_MONTHS = [
  'বৈশাখ',
  'জ্যৈষ্ঠ',
  'আষাঢ়',
  'শ্রাবণ',
  'ভাদ্র',
  'আশ্বিন',
  'কার্তিক',
  'অগ্রহায়ণ',
  'পৌষ',
  'মাঘ',
  'ফাল্গুন',
  'চৈত্র',
];

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

function getDhakaParts(ms: number) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  }).formatToParts(new Date(ms));

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour') % 24,
    minute: get('minute'),
    second: get('second'),
  };
}

function getBanglaPeriod(hour24: number): string {
  if (hour24 >= 4 && hour24 < 12) return 'সকাল';
  if (hour24 >= 12 && hour24 < 16) return 'দুপুর';
  if (hour24 >= 16 && hour24 < 18) return 'বিকাল';
  if (hour24 >= 18 && hour24 < 20) return 'সন্ধ্যা';
  return 'রাত';
}

export function formatBanglaTime(ms: number, includeSeconds = false): string {
  const { hour, minute, second } = getDhakaParts(ms);
  const period = getBanglaPeriod(hour);
  const hour12 = hour % 12 || 12;
  const hh = toBanglaDigits(hour12);
  const mm = toBanglaDigits(String(minute).padStart(2, '0'));
  if (includeSeconds) {
    const ss = toBanglaDigits(String(second).padStart(2, '0'));
    return `${period} ${hh}:${mm}:${ss}`;
  }
  return `${period} ${hh}:${mm}`;
}

/** Revised Bangladesh Bangla Academy calendar date in Bangla */
export function getBanglaCalendarDate(ms: number): string {
  const { year, month, day } = getDhakaParts(ms);
  const isGregLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

  // Bangabda starts on April 14
  const boishakhStartYear =
    month > 4 || (month === 4 && day >= 14) ? year : year - 1;
  const banglaYear = boishakhStartYear - 593;

  // Month lengths in revised Bangladesh calendar (Falgun is 30 in leap year)
  const falgunLeapYear =
    ((boishakhStartYear + 1) % 4 === 0 &&
      (boishakhStartYear + 1) % 100 !== 0) ||
    (boishakhStartYear + 1) % 400 === 0;

  const monthLengths = [
    31, // বৈশাখ
    31, // জ্যৈষ্ঠ
    31, // আষাঢ়
    31, // শ্রাবণ
    31, // ভাদ্র
    31, // আশ্বিন
    30, // কার্তিক
    30, // অগ্রহায়ণ
    30, // পৌষ
    30, // মাঘ
    falgunLeapYear ? 30 : 29, // ফাল্গুন
    30, // চৈত্র
  ];

  // Days elapsed since April 14 of boishakhStartYear (using UTC midnight math)
  const currentUtc = Date.UTC(year, month - 1, day);
  const startUtc = Date.UTC(boishakhStartYear, 3, 14);
  let daysSinceStart = Math.floor((currentUtc - startUtc) / 86_400_000);
  if (daysSinceStart < 0) daysSinceStart = 0;

  // Handle any extra day if needed
  let bMonthIdx = 0;
  while (bMonthIdx < 11 && daysSinceStart >= monthLengths[bMonthIdx]) {
    daysSinceStart -= monthLengths[bMonthIdx];
    bMonthIdx++;
  }
  const bDay = daysSinceStart + 1;
  void isGregLeap;

  return `${toBanglaDigits(bDay)} ${BANGLA_MONTHS[bMonthIdx]}, ${toBanglaDigits(banglaYear)} বঙ্গাব্দ`;
}

/** Islamic Hijri calendar date in Bangla */
export function getHijriCalendarDate(ms: number): string {
  const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(new Date(ms));

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const day = get('day');
  const monthIdx = Math.max(0, Math.min(11, get('month') - 1));
  const year = get('year');

  return `${toBanglaDigits(day)} ${HIJRI_MONTHS_BN[monthIdx]}, ${toBanglaDigits(year)} হিজরি`;
}

/** Gregorian (English) date written in Bangla (forced Bangla digits for iOS Safari) */
export function getEnglishDateInBangla(ms: number): string {
  const formatted = new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(ms));
  return toBanglaDigits(formatted);
}

export function formatLiveBstDateTime(nowMs: number): string {
  const weekday = new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
  }).format(new Date(nowMs));
  return `${weekday}, ${formatBanglaTime(nowMs, true)}`;
}

export function formatShortBanglaDate(ms: number): string {
  return new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
  }).format(new Date(ms));
}

export const TARGET_MS = new Date(WEDDING_TARGET_ISO).getTime();
export const CEREMONY_NOON_MS = new Date(CEREMONY_NOON_ISO).getTime();
export const CEREMONY_END_MS = new Date(CEREMONY_END_ISO).getTime();
export const START_MS = new Date(JOURNEY_START_ISO).getTime();

export const WEDDING_DATE_BN = new Intl.DateTimeFormat('bn-BD', {
  timeZone: 'Asia/Dhaka',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date(TARGET_MS));

export const WEDDING_DATE_SHORT_BN = new Intl.DateTimeFormat('bn-BD', {
  timeZone: 'Asia/Dhaka',
  day: 'numeric',
  month: 'long',
}).format(new Date(TARGET_MS));

export const WEDDING_WEEKDAY_BN = new Intl.DateTimeFormat('bn-BD', {
  timeZone: 'Asia/Dhaka',
  weekday: 'long',
}).format(new Date(TARGET_MS));

export const WEDDING_FULL_DATE_BN = `${WEDDING_DATE_BN} • ${WEDDING_WEEKDAY_BN}`;

function toUtcCompact(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
}

export const WEDDING_ICS_START_UTC = toUtcCompact(CEREMONY_NOON_MS);
export const WEDDING_ICS_END_UTC = toUtcCompact(CEREMONY_END_MS);

const MS_PER_DAY = 86_400_000;

/** Slider split point: 0..0.50 = Today -> Jan 14 (first 25% of video), 0.50..1 = Jan 15 12 PM -> 6 PM (remaining 75%) */
export const PREVIEW_CEREMONY_SPLIT = 0.5;

export interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  daysRemainingCeil: number;
  daysRemainingFloat: number;
  /** Video progress in [0, 1] for the current real-world timestamp */
  videoProgress: number;
  isWeddingDay: boolean;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function getLiveVideoProgress(nowMs: number): number {
  if (nowMs <= START_MS) return 0;
  if (nowMs < TARGET_MS) {
    const t = (nowMs - START_MS) / (TARGET_MS - START_MS);
    return clamp(t, 0, 1) * 0.25;
  }
  if (nowMs < CEREMONY_NOON_MS) {
    return 0.25;
  }
  const ceremonyT = (nowMs - CEREMONY_NOON_MS) / (CEREMONY_END_MS - CEREMONY_NOON_MS);
  return 0.25 + clamp(ceremonyT, 0, 1) * 0.75;
}

export function getCountdownState(nowMs: number = Date.now()): CountdownState {
  const diffMs = Math.max(0, TARGET_MS - nowMs);
  const isWeddingDay = diffMs <= 0;

  const days = Math.floor(diffMs / MS_PER_DAY);
  const hours = Math.floor((diffMs % MS_PER_DAY) / 3_600_000);
  const minutes = Math.floor((diffMs % 3_600_000) / 60_000);
  const seconds = Math.floor((diffMs % 60_000) / 1_000);

  const daysRemainingFloat = diffMs / MS_PER_DAY;
  const daysRemainingCeil = Math.ceil(daysRemainingFloat);
  const videoProgress = getLiveVideoProgress(nowMs);

  return {
    days,
    hours,
    minutes,
    seconds,
    daysRemainingCeil,
    daysRemainingFloat,
    videoProgress,
    isWeddingDay,
  };
}

export function getPreviewDetails(
  sliderVal: number,
  nowMs: number = Date.now(),
): {
  videoProgress: number;
  daysRemaining: number;
  formattedDate: string;
  phaseLabel: string;
  isWeddingDay: boolean;
} {
  const s = clamp(sliderVal, 0, 1);
  const effectiveStartMs = clamp(nowMs, START_MS, TARGET_MS - 1);
  const startVideoProgress = getLiveVideoProgress(effectiveStartMs);

  if (s <= PREVIEW_CEREMONY_SPLIT && nowMs < TARGET_MS) {
    const t = s / PREVIEW_CEREMONY_SPLIT;
    const jan14EndMs = TARGET_MS - 1;
    const simulatedMs = effectiveStartMs + t * (jan14EndMs - effectiveStartMs);
    const videoProgress = startVideoProgress + t * (0.25 - startVideoProgress);
    const daysRemaining = Math.max(1, Math.ceil((TARGET_MS - simulatedMs) / MS_PER_DAY));

    const formattedDate = getEnglishDateInBangla(simulatedMs);

    return {
      videoProgress,
      daysRemaining,
      formattedDate,
      phaseLabel: formattedDate,
      isWeddingDay: false,
    };
  }

  const ceremonyT =
    nowMs >= TARGET_MS
      ? s
      : (s - PREVIEW_CEREMONY_SPLIT) / (1 - PREVIEW_CEREMONY_SPLIT);
  const simulatedMs = CEREMONY_NOON_MS + ceremonyT * (CEREMONY_END_MS - CEREMONY_NOON_MS);
  const videoProgress = 0.25 + ceremonyT * 0.75;

  const formattedTime = formatBanglaTime(simulatedMs, false);

  return {
    videoProgress,
    daysRemaining: 0,
    formattedDate: `${WEDDING_DATE_BN} • ${formattedTime}`,
    phaseLabel: `বিয়ের দিন • ${formattedTime}`,
    isWeddingDay: true,
  };
}

export function videoProgressToSlider(
  videoProgress: number,
  nowMs: number = Date.now(),
): number {
  const vp = clamp(videoProgress, 0, 1);
  if (nowMs >= TARGET_MS) {
    return clamp((vp - 0.25) / 0.75, 0, 1);
  }
  const effectiveStartMs = clamp(nowMs, START_MS, TARGET_MS - 1);
  const startVp = getLiveVideoProgress(effectiveStartMs);
  if (vp <= 0.25) {
    const span = Math.max(0.0001, 0.25 - startVp);
    return clamp((vp - startVp) / span, 0, 1) * PREVIEW_CEREMONY_SPLIT;
  }
  return (
    PREVIEW_CEREMONY_SPLIT +
    ((vp - 0.25) / 0.75) * (1 - PREVIEW_CEREMONY_SPLIT)
  );
}

const DAILY_ISLAMIC_QUOTES = [
  '“তিনিই তোমাদের জন্য তোমাদের মধ্য থেকেই জীবনসঙ্গী সৃষ্টি করেছেন, যাতে তোমরা তাদের কাছে প্রশান্তি পাও।” — সূরা আর-রূম (৩০:২১)',
  '“বিয়ে আমার সুন্নত; যে আমার সুন্নত অনুযায়ী চলে না, সে আমার দলভুক্ত নয়।” — সহীহ বুখারী',
  '“আল্লাহ আপনাদের ভালোবাসা, বিশ্বাস ও পারস্পরিক সম্মানের বন্ধনকে চিরস্থায়ী করুন।”',
  '“প্রতিটি দিন একটু একটু করে এগিয়ে আসছে সেই কাঙ্ক্ষিত শুভ মুহূর্ত।”',
  '“বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা ওয়া জামাআ বাইনাকুমা ফি খাইর।”',
  '“নতুন জীবনের পথচলায় আপনাদের জন্য রইল অফুরন্ত দোয়া ও ভালোবাসা।”',
];

export function getDailyWeddingQuote(daysRemaining: number, isWeddingDay: boolean): string {
  if (isWeddingDay) {
    return '“বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা ওয়া জামাআ বাইনাকুমা ফি খাইর।” — আজ ফয়সালের শুভ বিবাহ!';
  }
  const idx = Math.abs(daysRemaining) % DAILY_ISLAMIC_QUOTES.length;
  return DAILY_ISLAMIC_QUOTES[idx];
}
