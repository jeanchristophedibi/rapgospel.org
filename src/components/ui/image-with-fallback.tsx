"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { canOptimizeImage } from "@/lib/image-hosts";

const DEFAULT_FALLBACK_SRC = "/images/default-sq1.jpg";

export function ImageWithFallback({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  ...props
}: ImageProps & {
  fallbackSrc?: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <Image
      {...props}
      src={currentSrc}
      alt={alt}
      unoptimized={!canOptimizeImage(currentSrc)}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
    />
  );
}
