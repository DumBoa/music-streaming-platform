import React from 'react';

interface SonoraLogoProps {
  className?: string;
}

/** Custom geometric turntable & resonance emblem for Sonora (solid flat vector, no gradients). */
export const SonoraLogo: React.FC<SonoraLogoProps> = ({ className = 'w-5 h-5' }) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14.5 9.5A7.5 7.5 0 1 0 22 17"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="14.5" cy="17" r="2.4" fill="currentColor" />
      <circle cx="23.5" cy="8.5" r="2.1" fill="currentColor" />
      <path
        d="M23.5 8.5L19.6 14.3"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};
