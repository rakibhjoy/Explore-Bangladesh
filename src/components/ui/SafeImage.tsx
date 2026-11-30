import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackText?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className,
  fallbackText,
  ...props
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-forest-100 to-forest-200/70 text-forest-700 p-4 text-center',
          className
        )}
        role="img"
        aria-label={alt || 'Placeholder image'}
      >
        <ImageOff className="h-7 w-7 opacity-60 mb-1.5" />
        <span className="text-xs font-medium opacity-80">{fallbackText || alt || 'Explore Bangladesh'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={cn('object-cover', className)}
      {...props}
    />
  );
};

