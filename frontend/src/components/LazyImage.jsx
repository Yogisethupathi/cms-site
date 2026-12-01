import React, { useState, useEffect, useRef } from "react";
import { Image as ImageIcon } from "lucide-react";

/**
 * Reusable LazyImage component with IntersectionObserver,
 * placeholder skeleton, and smooth fade-in once loaded.
 */
export default function LazyImage({
  src,
  alt = "",
  className = "",
  containerClassName = "",
  placeholder = null,
  fallback = null,
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    // Reset state on src change
    setIsLoaded(false);
    setHasError(false);

    if (!imgRef.current) return;

    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "100px" }
    );

    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [src]);

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden ${containerClassName}`}
    >
      {/* Skeleton loading shimmer if not loaded */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-slate-800/50 animate-pulse flex items-center justify-center">
          {placeholder || (
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
          )}
        </div>
      )}

      {/* Actual image when in viewport */}
      {isInView && !hasError && (
        <img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`transition-opacity duration-500 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${className}`}
          {...props}
        />
      )}

      {/* Fallback state on error */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800/80 text-slate-400 p-2 text-center text-xs">
          {fallback || (
            <>
              <ImageIcon className="w-6 h-6 mb-1 opacity-50" />
              <span>Image unavailable</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}
