import React from 'react';

interface RoyalCornerOrnamentsProps {
  className?: string;
}

const CornerSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none absolute h-8 w-8 sm:h-11 sm:w-11 text-amber-300/60 z-30 ${className}`}
  >
    {/* Outer L-frame */}
    <path
      d="M4 44 V14 C4 8.5 8.5 4 14 4 H44"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Inner curved alpana arch */}
    <path
      d="M10 34 V16 C10 12.7 12.7 10 16 10 H34"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      opacity="0.75"
    />
    {/* Floral / Islamic corner motif */}
    <path
      d="M14 14 C18 14 21 17 21 21 C17 21 14 18 14 14 Z"
      fill="currentColor"
      opacity="0.65"
    />
    <circle cx="10" cy="10" r="2.2" fill="currentColor" />
    <circle cx="28" cy="10" r="1.4" fill="currentColor" opacity="0.7" />
    <circle cx="10" cy="28" r="1.4" fill="currentColor" opacity="0.7" />
  </svg>
);

export const RoyalCornerOrnaments: React.FC<RoyalCornerOrnamentsProps> = () => {
  return (
    <>
      <CornerSvg className="top-2 left-2 sm:top-3 sm:left-3" />
      <CornerSvg className="top-2 right-2 sm:top-3 sm:right-3 scale-x-[-1]" />
      <CornerSvg className="bottom-2 left-2 sm:bottom-3 sm:left-3 scale-y-[-1]" />
      <CornerSvg className="bottom-2 right-2 sm:bottom-3 sm:right-3 scale-x-[-1] scale-y-[-1]" />
    </>
  );
};
