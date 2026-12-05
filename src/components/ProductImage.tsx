import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  title: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({
  src,
  alt,
  title,
  priority = false,
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E6F4EA] text-[#4A6355] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="text-[#257D4C]/70 mb-3"
        >
          <path
            d="M24 40V10M24 16C18 16 14 12 14 7C20 7 24 11 24 16ZM24 23C30 23 34 19 34 14C28 14 24 18 24 23ZM24 30C18 30 14 26 14 21C20 21 24 25 24 30ZM24 35C30 35 34 31 34 26C28 26 24 30 24 35Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-xs font-medium text-center text-[#12261B]/80">{title}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#E6F4EA] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
