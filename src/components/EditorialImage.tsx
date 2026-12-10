import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  style?: React.CSSProperties;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'ZSFilm Production',
  priority = false,
  style,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] select-none p-6 text-center ${className}`}
      >
        <Camera className="w-6 h-6 mb-3 opacity-50" strokeWidth={1.25} />
        <span className="font-editorial text-xs uppercase tracking-[0.2em]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
}
