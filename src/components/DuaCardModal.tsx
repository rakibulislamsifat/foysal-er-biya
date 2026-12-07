import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Download, Share2, Heart, Check } from 'lucide-react';
import {
  getBanglaCalendarDate,
  getEnglishDateInBangla,
  getHijriCalendarDate,
  WEDDING_FULL_DATE_BN,
} from '../utils/countdown';
import { RoyalCornerOrnaments } from './RoyalCornerOrnaments';
import { WishItem } from './WishesSection';

interface DuaCardModalProps {
  wish: WishItem | null;
  onClose: () => void;
}

const SITE_URL = 'https://foysal-er-biya.vercel.app/';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function generateDuaCardPngBlob(
  wish: WishItem,
  banglaDate: string,
  hijriDate: string,
  englishDate: string,
): Promise<Blob | null> {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Deep royal maroon background gradient
  const bg = ctx.createRadialGradient(w / 2, h * 0.35, 80, w / 2, h / 2, 900);
  bg.addColorStop(0, '#681023');
  bg.addColorStop(0.55, '#3D0713');
  bg.addColorStop(1, '#1E0308');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle royal mandala glow in center
  const glow = ctx.createRadialGradient(w / 2, 680, 40, w / 2, 680, 420);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.12)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Outer & inner golden borders
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.8)';
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, w - 120, h - 120);

  // Ornamental inner arch top
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, 260, 410, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Corner floral accents
  const corners = [
    [60, 60],
    [w - 60, 60],
    [60, h - 60],
    [w - 60, h - 60],
  ];
  ctx.fillStyle = '#FCD34D';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';

  // Bismillah & Arabic Wedding Dua
  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 32px "Noto Serif Bengali", serif';
  ctx.fillText('বিসমিল্লাহির রাহমানির রাহিম', w / 2, 165);

  ctx.fillStyle = 'rgba(253, 230, 138, 0.85)';
  ctx.font = '500 24px "Noto Sans Bengali", sans-serif';
  ctx.fillText('বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা', w / 2, 215);

  // Gold divider with center diamond
  const divGrad = ctx.createLinearGradient(220, 0, w - 220, 0);
  divGrad.addColorStop(0, 'transparent');
  divGrad.addColorStop(0.5, '#FBBF24');
  divGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(220, 265);
  ctx.lineTo(w - 220, 265);
  ctx.stroke();

  ctx.fillStyle = '#FDE68A';
  ctx.save();
  ctx.translate(w / 2, 265);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();

  // Wedding Title
  ctx.fillStyle = '#FFF8EB';
  ctx.font = '700 66px "Noto Serif Bengali", serif';
  ctx.fillText('ফয়সালের শুভ বিবাহ', w / 2, 365);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '600 30px "Noto Sans Bengali", sans-serif';
  ctx.fillText(WEDDING_FULL_DATE_BN, w / 2, 425);

  // Message Box
  ctx.fillStyle = 'rgba(27, 3, 8, 0.55)';
  ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(110, 475, w - 220, 440, 32);
  ctx.fill();
  ctx.stroke();

  // Dua Message
  ctx.fillStyle = '#FFF7E6';
  ctx.font = '500 38px "Noto Sans Bengali", sans-serif';
  const lines = wrapCanvasText(ctx, `“${wish.message}”`, w - 310);
  const lineHeight = 58;
  const startY = 475 + 220 - ((lines.length - 1) * lineHeight) / 2;
  lines.slice(0, 6).forEach((line, i) => {
    ctx.fillText(line, w / 2, startY + i * lineHeight);
  });

  // Sender Signature
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 36px "Noto Serif Bengali", serif';
  ctx.fillText(`— দোয়া ও ভালোবাসায়, ${wish.name}`, w / 2, 1005);

  // 3-Calendar Date Strip
  ctx.fillStyle = 'rgba(253, 230, 138, 0.78)';
  ctx.font = '500 22px "Noto Sans Bengali", sans-serif';
  ctx.fillText(`${banglaDate}  •  ${hijriDate}`, w / 2, 1110);
  ctx.fillText(englishDate, w / 2, 1150);

  // Footer URL
  ctx.fillStyle = 'rgba(253, 230, 138, 0.55)';
  ctx.font = '500 22px "Noto Sans Bengali", sans-serif';
  ctx.fillText('foysal-er-biya.vercel.app', w / 2, 1235);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export const DuaCardModal: React.FC<DuaCardModalProps> = ({ wish, onClose }) => {
  const [downloaded, setDownloaded] = useState(false);

  if (!wish) return null;

  const nowMs = Date.now();
  const banglaDate = getBanglaCalendarDate(nowMs);
  const hijriDate = getHijriCalendarDate(nowMs);
  const englishDate = getEnglishDateInBangla(nowMs);

  const handleDownloadCard = async () => {
    const blob = await generateDuaCardPngBlob(wish, banglaDate, hijriDate, englishDate);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foysal-dua-card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  const shareImageCard = async (fallbackType: 'facebook' | 'whatsapp') => {
    const blob = await generateDuaCardPngBlob(wish, banglaDate, hijriDate, englishDate);
    if (!blob) return;

    const file = new File([blob], 'foysal-dua-card.png', { type: 'image/png' });

    // Mobile (99% of users): share ONLY the PNG image file so WhatsApp/Facebook sends it as an image
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'ফয়সালের শুভ বিবাহ',
        });
        return;
      } catch {
        // User cancelled share sheet
        return;
      }
    }

    // Desktop fallback: download the PNG card image + open platform if needed
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foysal-dua-card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);

    if (fallbackType === 'facebook') {
      const dynamicDuaUrl = `${SITE_URL}dua?name=${encodeURIComponent(wish.name)}&msg=${encodeURIComponent(wish.message)}`;
      const fbUrl = new URL('https://www.facebook.com/sharer/sharer.php');
      fbUrl.searchParams.set('u', dynamicDuaUrl);
      window.open(fbUrl.toString(), '_blank', 'noopener,noreferrer');
    }
  };

  const handleShareFacebook = () => {
    void shareImageCard('facebook');
  };

  const handleShareWhatsApp = () => {
    void shareImageCard('whatsapp');
  };

  const handleNativeShareWithImage = () => {
    void shareImageCard('whatsapp');
  };

  const modalContent = (
    <AnimatePresence>
      {wish && (
        <motion.div
          key="dua-card-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
        >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 18 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md my-auto"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="দোয়া কার্ড বন্ধ করুন"
            className="absolute -top-3 -right-2 sm:-top-3.5 sm:-right-3.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/60 bg-[#3B0813] text-amber-100 shadow-lg hover:bg-[#5C0A18] transition cursor-pointer touch-manipulation"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Royal Wedding Dua Card */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/65 bg-[radial-gradient(circle_at_top,_#741227_0%,_#430816_50%,_#1B0207_100%)] p-6 sm:p-9 text-center shadow-[0_24px_90px_rgba(0,0,0,0.85)]">
            {/* Inner double hairline frame */}
            <div className="pointer-events-none absolute inset-3 rounded-2xl border border-amber-300/25" />
            {/* Soft golden ambient top glow */}
            <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-44 w-72 rounded-full bg-amber-400/15 blur-3xl" />

            <RoyalCornerOrnaments />

            <p className="relative font-display text-xs sm:text-sm font-semibold text-amber-200/95 tracking-wide">
              বিসমিল্লাহির রাহমানির রাহিম
            </p>
            <p className="relative mt-0.5 text-[11px] sm:text-xs text-amber-100/80">
              বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা
            </p>

            {/* Ornamental Divider with Center Diamond */}
            <div className="relative mx-auto my-3.5 flex items-center justify-center w-48">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-amber-300/75" />
              <span className="mx-2 h-2 w-2 rotate-45 bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
              <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-amber-300/75" />
            </div>

            <h3 className="relative font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#FFF8EB] via-[#FDE68A] to-[#FFF8EB] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
              ফয়সালের শুভ বিবাহ
            </h3>
            <p className="relative text-xs sm:text-sm font-semibold text-amber-300/90 mt-1">
              {WEDDING_FULL_DATE_BN}
            </p>

            {/* Dua Message Box */}
            <div className="relative mt-5 rounded-2xl border border-amber-300/35 bg-[#190207]/60 px-5 py-6 shadow-inner">
              <p className="text-sm sm:text-base text-[#FFF8EA] leading-relaxed font-medium">
                “{wish.message}”
              </p>
            </div>

            {/* Sender Name */}
            <p className="relative mt-5 inline-flex items-center justify-center gap-1.5 font-display text-base sm:text-lg font-bold text-amber-200">
              <Heart className="h-4 w-4 text-rose-400 fill-rose-400" />
              <span>দোয়া ও ভালোবাসায়, {wish.name}</span>
            </p>

            {/* 3-Calendar Footer */}
            <div className="relative mt-3.5 pt-3 border-t border-amber-300/15 text-[10px] sm:text-[11px] text-amber-100/75 space-y-0.5">
              <p>
                {banglaDate} • {hijriDate}
              </p>
              <p>{englishDate}</p>
            </div>
          </div>

          {/* Share & Download Actions */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleShareFacebook}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1877F2] hover:bg-[#166FE5] px-4 py-3 text-xs sm:text-sm font-bold text-white shadow-lg transition active:scale-95 cursor-pointer touch-manipulation"
            >
              <span>Facebook-এ শেয়ার</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#22C35E] px-4 py-3 text-xs sm:text-sm font-bold text-[#082412] shadow-lg transition active:scale-95 cursor-pointer touch-manipulation"
            >
              <span>WhatsApp-এ শেয়ার</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/40 bg-[#3B0813] hover:bg-[#4F0C1B] px-3 py-2.5 text-xs sm:text-sm font-semibold text-amber-100 shadow-md transition active:scale-95 cursor-pointer touch-manipulation"
            >
              {downloaded ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>সেভ হয়েছে!</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 text-amber-300" />
                  <span>কার্ড ছবি সেভ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNativeShareWithImage}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/40 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-3 py-2.5 text-xs sm:text-sm font-bold text-[#2B060E] shadow-md transition active:scale-95 cursor-pointer touch-manipulation"
            >
              <Share2 className="h-4 w-4" />
              <span>ছবিসহ পোস্ট করুন</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};
