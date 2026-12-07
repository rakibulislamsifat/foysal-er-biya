import React, { Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Send, MessageCircleHeart } from 'lucide-react';
import { formatShortBanglaDate } from '../utils/countdown';
import { RoyalCornerOrnaments } from './RoyalCornerOrnaments';

const DuaCardModal = React.lazy(() =>
  import('./DuaCardModal').then((m) => ({ default: m.DuaCardModal })),
);

export interface WishItem {
  id: string;
  name: string;
  message: string;
  dateLabel: string;
}

const INITIAL_WISHES: WishItem[] = [
  {
    id: 'w1',
    name: 'রিয়া আক্তার',
    message:
      'ফয়সাল ভাই, আল্লাহ তায়ালা তোমাদের নতুন জীবনকে সুখ, শান্তি ও অফুরন্ত বরকতে ভরিয়ে দিন। শুভ বিবাহ!',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w2',
    name: 'ফারিহা আফরোজ লিসা',
    message:
      'বারাকাল্লাহু লাকুমা ওয়া বারাকা আলাইকুমা! ১৫ জানুয়ারির জন্য অধীর আগ্রহে অপেক্ষা করছি।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w3',
    name: 'জেসুন',
    message:
      'দুজনের জন্য অনেক অনেক দোয়া ও ভালোবাসা রইল। সারাজীবন যেন এভাবেই হাসিখুশি থাকো।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w4',
    name: 'তানভীর হাসান',
    message:
      'বন্ধু, জীবনের নতুন অধ্যায় শুরু হচ্ছে! তোমাদের জুটি যেন চিরদিন অটুট থাকে, এই দোয়া করি।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w5',
    name: 'নুসরাত জাহান মিম',
    message:
      'অনেক অনেক শুভকামনা রইল! নতুন সংসার ভালোবাসা, সম্মান আর আনন্দে ভরে উঠুক।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w6',
    name: 'মাহমুদুল হক ও পরিবার',
    message:
      'আল্লাহ তোমাদের দাম্পত্য জীবনে রহমত ও বরকত দান করুন এবং প্রতিটি দিন সুন্দর করে তুলুন।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w7',
    name: 'সাদিয়া ইসলাম',
    message:
      'ফয়সাল ভাইয়ার বিয়ে নিয়ে আমরা সবাই ভীষণ এক্সাইটেড! অনেক দোয়া রইল দুজনের জন্য।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w8',
    name: 'আরিফুল ইসলাম',
    message:
      'সুখে-দুঃখে একসাথে পথ চলার এই সুন্দর অঙ্গীকার যেন সারাজীবন অক্ষুণ্ণ থাকে। শুভ বিবাহ!',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w9',
    name: 'তাসনিম তাবাসসুম',
    message:
      'দুজনের নতুন জীবনের প্রতিটি সকাল যেন হাসি আর প্রশান্তি নিয়ে আসে—এই কামনাই করি।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w10',
    name: 'নাফিস আহমেদ',
    message:
      'অবশেষে দিন গুনতে গুনতে সেই শুভ দিন আসছে! ১৫ জানুয়ারি দেখা হচ্ছে ইনশাআল্লাহ।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w11',
    name: 'সাবিনা ইয়াসমিন',
    message:
      'আল্লাহ আপনাদের ঘরকে জান্নাতের বাগানের মতো শান্তিময় ও বরকতময় করে দিন। আমিন।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w12',
    name: 'রাফিউল করিম',
    message:
      'ভাই, জীবনের সবচেয়ে সুন্দর যাত্রায় তোমাদের জন্য রইল হৃদয় থেকে ভালোবাসা ও শুভেচ্ছা।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w13',
    name: 'মেহজাবিন চৌধুরী',
    message:
      'দুটি মনের সুন্দর মিলনে শুরু হোক এক অনন্য গল্প। অনেক অনেক শুভকামনা ও দোয়া।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w14',
    name: 'ইমরান হোসেন',
    message:
      'নতুন সংসারের প্রতিটি মুহূর্ত যেন আনন্দ, বিশ্বাস আর ভালোবাসায় পূর্ণ থাকে।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w15',
    name: 'ফারজানা আক্তার',
    message:
      'ফয়সাল ও তার জীবনসঙ্গীর জন্য অফুরন্ত দোয়া রইল। আল্লাহ দুজনকে সবসময় ভালো রাখুন।',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w16',
    name: 'শাকিল মাহমুদ',
    message:
      'জুমাবারের পবিত্র দিনে তোমাদের নতুন জীবন শুরু হচ্ছে—আল্লাহ অনেক বরকত দান করুন!',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w17',
    name: 'লামিয়া রহমান',
    message:
      'ভালোবাসা ও পারস্পরিক শ্রদ্ধায় গড়ে উঠুক তোমাদের সুন্দর সংসার। শুভ বিবাহ!',
    dateLabel: '৭ ডিসেম্বর',
  },
  {
    id: 'w18',
    name: 'জুবায়ের আলম',
    message:
      'বন্ধু, তোর নতুন জীবনের জন্য অনেক শুভকামনা। সারাজীবন সুখে থাকিস দোস্ত!',
    dateLabel: '৭ ডিসেম্বর',
  },
];

const STORAGE_KEY = 'foysal-wedding-wishes-v3';

function loadInitialWishes(): WishItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WishItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_WISHES;
}

interface WishesSectionProps {
  onWishPosted: () => void;
}

export const WishesSection: React.FC<WishesSectionProps> = ({ onWishPosted }) => {
  const [wishes, setWishes] = useState<WishItem[]>(loadInitialWishes);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.floor(Math.random() * INITIAL_WISHES.length),
  );
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [createdWishCard, setCreatedWishCard] = useState<WishItem | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const duaName = params.get('duaName');
    const duaMsg = params.get('duaMsg');
    if (duaName && duaMsg) {
      return {
        id: 'shared-dua',
        name: duaName.slice(0, 50),
        message: duaMsg.slice(0, 180),
        dateLabel: formatShortBanglaDate(Date.now()),
      };
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('duaName') || params.has('duaMsg')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Pick a random next wish (different from current) every 4.2s
  useEffect(() => {
    if (wishes.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        let next = Math.floor(Math.random() * wishes.length);
        if (next === prev) {
          next = (prev + 1) % wishes.length;
        }
        return next;
      });
    }, 4200);
    return () => window.clearInterval(id);
  }, [wishes.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName || !trimmedMsg) return;

    const newWish: WishItem = {
      id: `w-${Date.now()}`,
      name: trimmedName,
      message: trimmedMsg,
      dateLabel: formatShortBanglaDate(Date.now()),
    };

    const next = [newWish, ...wishes];
    setWishes(next);
    setActiveIndex(0);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }

    setName('');
    setMessage('');
    setCreatedWishCard(newWish);
    onWishPosted();
  };

  const currentWish = wishes[activeIndex % wishes.length] ?? wishes[0];

  return (
    <section
      aria-label="মেহমানদের শুভেচ্ছা ও দোয়া কার্ড"
      className="w-full max-w-4xl mx-auto px-3 sm:px-4 mt-8 pb-6"
    >
      <div className="relative overflow-hidden rounded-3xl border border-amber-300/30 bg-[#3B0813]/70 p-5 sm:p-8 shadow-[0_16px_50px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <RoyalCornerOrnaments />

        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
            <MessageCircleHeart className="h-3.5 w-3.5 text-rose-400" />
            <span>দোয়া ও শুভকামনা</span>
          </div>
          <h2 className="mt-2.5 font-display text-xl sm:text-2xl font-bold text-[#FFF7E6]">
            নবদম্পতির জন্য দোয়া ও শুভকামনা
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-amber-100/75">
            আপনার আন্তরিক দোয়া ও ভালোবাসা আমাদের জন্য অমূল্য
          </p>
        </div>

        {/* Wish Form — 16px on mobile prevents iOS Safari auto-zoom */}
        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="আপনার নাম"
            maxLength={50}
            required
            className="sm:col-span-4 rounded-xl border border-amber-300/25 bg-[#2B060E]/80 px-3.5 py-3 text-base sm:text-sm text-cream placeholder:text-amber-100/45 focus:border-amber-400 focus:outline-none"
          />
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="আপনার দোয়া বা শুভকামনা লিখুন..."
            maxLength={180}
            required
            className="sm:col-span-6 rounded-xl border border-amber-300/25 bg-[#2B060E]/80 px-3.5 py-3 text-base sm:text-sm text-cream placeholder:text-amber-100/45 focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 px-4 py-3 text-sm font-semibold text-[#2B060E] shadow-md transition active:scale-95 cursor-pointer touch-manipulation"
          >
            <Send className="h-3.5 w-3.5" />
            <span>দোয়া পাঠান</span>
          </button>
        </form>

        {/* Single Randomly Rotating Wish Spotlight */}
        <div className="mt-6 max-w-xl mx-auto">
          <div className="min-h-[156px] sm:min-h-[136px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.article
                key={currentWish.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: 'easeInOut' }}
                className="w-full rounded-2xl border border-amber-300/25 bg-[#2B060E]/70 p-4 sm:p-5 shadow-md text-center"
              >
                <p className="text-sm sm:text-base text-amber-50/95 leading-relaxed">
                  “{currentWish.message}”
                </p>
                <div className="mt-3 pt-2.5 border-t border-amber-300/15 flex items-center justify-between text-xs text-amber-300/80">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
                    <Heart className="h-3.5 w-3.5 text-rose-400 fill-rose-400" />
                    {currentWish.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCreatedWishCard(currentWish)}
                    className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200 hover:bg-amber-400/20 transition cursor-pointer"
                  >
                    কার্ড দেখুন
                  </button>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Lazy-loaded Royal Wedding Dua Card Popup */}
      {createdWishCard && (
        <Suspense fallback={null}>
          <DuaCardModal
            wish={createdWishCard}
            onClose={() => setCreatedWishCard(null)}
          />
        </Suspense>
      )}
    </section>
  );
};
