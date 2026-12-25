import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface SlideImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SlideImage({ src, alt, className = '' }: SlideImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 text-slate-500 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShieldCheck className="w-10 h-10 text-blue-700/60 mb-3" strokeWidth={1.6} />
        <p className="text-xs font-medium text-slate-600 max-w-[260px] leading-relaxed">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
