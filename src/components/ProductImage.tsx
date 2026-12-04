import { useState } from 'react';
import { Lang } from '../types';

interface ProductImageProps {
  src: string;
  alt: string;
  title: string;
  lang?: Lang;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({
  src,
  alt,
  title,
  lang = 'bn',
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F6F1E5] border border-[#E6DEC8] text-[#4A6355] p-5 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="text-[#9A6B2F]/70 mb-2.5"
        >
          <path
            d="M24 40V10M24 16C18 16 14 12 14 7C20 7 24 11 24 16ZM24 23C30 23 34 19 34 14C28 14 24 18 24 23ZM24 30C18 30 14 26 14 21C20 21 24 25 24 30ZM24 35C30 35 34 31 34 26C28 26 24 30 24 35Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-xs font-semibold text-center text-[#12261B] line-clamp-1">
          {title}
        </span>
        <span className="mt-1 text-[11px] text-[#6B5B45] text-center">
          {lang === 'en' ? 'Verified photo pending' : 'আসল ছবি শীঘ্রই যুক্ত হবে'}
        </span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F6F1E5] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
